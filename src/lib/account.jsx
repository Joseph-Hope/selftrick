import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { clearJournal } from "./journal.js";
import { isAutomatic, useStore } from "./store.jsx";
import { merge, syncOnce, toCloud } from "./sync.js";

// Both values are public by design. The rules in the database protect each person's row.
const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const accountsOn = Boolean(URL && KEY);
/** Turn on once the sign-in email holds a code. Until then it holds only a link. */
export const codesOn = import.meta.env.VITE_EMAIL_CODES === "on";

const SESSION = "selftrick-session";
const META = "selftrick-sync"; // { user, rev, dirty }
const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
};
const write = (k, v) => {
  try {
    if (v) localStorage.setItem(k, JSON.stringify(v));
    else localStorage.removeItem(k);
  } catch {
    /* The store already warns when this browser cannot save. */
  }
};

// People who never sign in or work with a friend never download this code.
let loading;
export const getClient = () =>
  (loading ??= import("@supabase/supabase-js").then(({ createClient }) => createClient(URL, KEY, { auth: { storageKey: SESSION } }))).catch((e) => {
    loading = undefined;
    throw e;
  });

const progress = (db, user) => ({
  async load() {
    const { data, error } = await db.from("progress").select("data, rev").eq("user_id", user).maybeSingle();
    if (error) throw error;
    return data;
  },
  async save(data, rev) {
    const table = db.from("progress");
    const { data: rows, error } = await (rev ? table.update({ data, rev: rev + 1 }).eq("user_id", user).eq("rev", rev) : table.insert({ user_id: user, data })).select("rev");
    if (error?.code === "23505") return null;
    if (error) throw error;
    return rows[0]?.rev ?? null;
  },
});

const fragment = new URLSearchParams(typeof location === "undefined" ? "" : location.hash.slice(1));
const linkFailed = fragment.has("error_code") || fragment.has("error");
const Account = createContext({ user: null });
export const useAccount = () => useContext(Account);

export function AccountProvider({ children }) {
  const { s, today, adopt, erase } = useStore();
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null); // true, false, or null while it is not known
  const [ready, setReady] = useState(!accountsOn);
  const [status, setStatus] = useState("saving"); // saving, saved or waiting
  const now = useRef({ s, today });
  now.current = { s, today };
  const busy = useRef(false);
  const again = useRef(false);

  // Start the account code only for someone who is signed in, or who just opened a sign-in link.
  const listen = useRef(null);
  const connect = useCallback(async () => {
    const db = await getClient();
    listen.current ??= db.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ? { id: session.user.id, email: session.user.email } : null);
      setReady(true);
    });
    return db;
  }, []);
  useEffect(() => {
    if (!accountsOn) return;
    if (read(SESSION) || fragment.has("access_token")) connect().catch(() => setReady(true));
    else setReady(true);
  }, [connect]);

  const id = user?.id;
  const sync = useCallback(async () => {
    if (!id) return;
    if (busy.current) {
      again.current = true;
      return;
    }
    busy.current = true;
    setStatus("saving");
    let worked = false;
    try {
      const db = await getClient();
      const before = now.current.s;
      const { state, rev } = await syncOnce({ api: progress(db, id), user: id, meta: read(META), local: before, today: now.current.today });
      const latest = now.current.s;
      const moved = latest !== before; // the person kept going while this was saving
      write(META, { user: id, rev, dirty: moved });
      if (!moved && state !== before) adopt(state);
      if (moved && state !== before) adopt(merge(latest, toCloud(state), now.current.today));
      again.current ||= moved;
      worked = true;
    } catch {
      /* Offline, or the account cannot be reached. The next change, or coming back online, tries again. */
    }
    busy.current = false;
    setStatus(worked ? "saved" : "waiting");
    if (again.current && worked) {
      again.current = false;
      sync();
    }
  }, [id, adopt]);

  useEffect(() => {
    if (!ready) return;
    if (!id) return setAdmin(false);
    setAdmin(null);
    getClient()
      .then((db) => db.from("admins").select("user_id").maybeSingle())
      .then(({ data }) => setAdmin(Boolean(data)))
      .catch(() => setAdmin(false));
  }, [id, ready]);

  useEffect(() => {
    if (!id) return;
    sync();
    const wake = () => sync();
    window.addEventListener("online", wake);
    document.addEventListener("visibilitychange", wake);
    return () => {
      window.removeEventListener("online", wake);
      document.removeEventListener("visibilitychange", wake);
    };
  }, [id, sync]);

  // Remember that this device has something new, then save it a moment later.
  useEffect(() => {
    const meta = read(META);
    if (isAutomatic(s) || !meta) return;
    if (!meta.dirty) write(META, { ...meta, dirty: true });
    if (!id) return;
    const t = setTimeout(sync, 1500);
    return () => clearTimeout(t);
  }, [s, id, sync]);

  const value = useMemo(
    () => ({
      user,
      ready,
      admin,
      status,
      linkFailed,
      sync,
      async sendEmail(email) {
        const db = await connect();
        const { error } = await db.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/account` } });
        if (error) throw error;
      },
      async useCode(email, token) {
        const db = await connect();
        const { error } = await db.auth.verifyOtp({ email, token, type: "email" });
        if (error) throw error;
      },
      /** Leaves nothing on this device. Fails if the newest changes are not in the account yet. */
      async signOut() {
        const db = await getClient();
        for (let i = 0; i < 20 && busy.current; i++) await new Promise((done) => setTimeout(done, 250));
        await sync();
        if (busy.current || read(META)?.dirty) throw new Error("not saved");
        const { error } = await db.auth.signOut({ scope: "local" });
        if (error) throw error;
        write(META, null);
        await clearJournal().catch(() => {});
        erase();
      },
      async deleteAccount() {
        const db = await getClient();
        const { error } = await db.rpc("delete_my_account");
        if (error) throw error;
        await db.auth.signOut({ scope: "local" });
        write(SESSION, null); // The account is gone, so forget it here even if signing out failed.
        setUser(null);
        write(META, null);
        await clearJournal().catch(() => {});
        erase();
      },
    }),
    [user, ready, admin, status, connect, sync, erase],
  );
  return <Account.Provider value={value}>{children}</Account.Provider>;
}

