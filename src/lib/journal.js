// The journal and progress photos. Pictures are too big for the place where the rest is kept, so they have their own
// store in the browser. A copy goes to the account only if the person asks for it.
// An entry is { id, kind, day, body, img, at, gone, dirty }. `dirty` means the account does not have it yet.
import { useCallback, useEffect, useState } from "react";

const request = (r) =>
  new Promise((ok, no) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
let opened;
const open = () => {
  if (!opened) {
    const r = indexedDB.open("selftrick-journal", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("entries", { keyPath: "id" });
    opened = request(r).catch((e) => {
      opened = undefined;
      throw e;
    });
  }
  return opened;
};
const run = async (mode, work) => {
  const t = (await open()).transaction("entries", mode);
  const done = new Promise((ok, no) => {
    t.oncomplete = ok;
    t.onabort = t.onerror = () => no(t.error);
  });
  const got = await work(t.objectStore("entries"));
  await done;
  return got;
};
export const readAll = () => run("readonly", (x) => request(x.getAll()));
const put = (list) => run("readwrite", (x) => list.forEach((e) => x.put(e)));
/** Removes the journal from this browser. */
export const clearJournal = () => run("readwrite", (x) => x.clear());
/** How many entries are only in this browser. */
export const onlyHere = async () => (await readAll()).filter((e) => e.dirty && !e.gone).length;

/** What to send and what to fetch. The newest version of an entry wins. */
export function compare(local, remote) {
  const here = new Map(local.map((e) => [e.id, e]));
  const there = new Map(remote.map((e) => [e.id, Date.parse(e.at)]));
  const newer = (e) => !there.has(e.id) || Date.parse(e.at) > there.get(e.id);
  return {
    // Removals and writing go first, so that a full account can still make room and keep the words.
    push: local.filter((e) => newer(e) && !(e.gone && !there.has(e.id))).sort((a, b) => Boolean(a.img) - Boolean(b.img)),
    pull: remote.filter((e) => !here.has(e.id) || Date.parse(e.at) > Date.parse(here.get(e.id).at)).map((e) => e.id),
  };
}

const FIELDS = "id, kind, day, body, img, gone, at";
async function copy(db) {
  const local = await readAll();
  const { data: remote, error } = await db.from("entries").select("id, at").limit(4000);
  if (error) throw error;
  const { push, pull } = compare(local, remote);
  for (let i = 0; i < pull.length; i += 10) {
    const { data, error } = await db.from("entries").select(FIELDS).in("id", pull.slice(i, i + 10));
    if (error) throw error;
    await put(data.map((e) => ({ ...e, dirty: false })));
  }
  for (const { dirty, ...e } of push) {
    const { error } = await db.from("entries").upsert(e);
    if (error) throw error;
    await put([{ ...e, dirty: false }]);
  }
}

/** Every entry, newest first, or null until they are read. `db` is a function that gives the account, or null to stay on this device. */
export function useJournal(db) {
  const [entries, setEntries] = useState(null);
  const [state, setState] = useState(""); // "", "copying", "copied", "full", "waiting" or "broken"
  const load = useCallback(async () => {
    try {
      setEntries((await readAll()).filter((e) => !e.gone).sort((a, b) => b.day.localeCompare(a.day) || b.at.localeCompare(a.at)));
    } catch {
      setEntries([]);
      setState("broken");
    }
  }, []);
  const sync = useCallback(async () => {
    if (!db) return;
    setState("copying");
    try {
      await copy(await db());
      setState("copied");
    } catch (e) {
      setState(e.code === "P0001" ? "full" : "waiting");
    }
    load();
  }, [db, load]);
  useEffect(() => {
    load().then(sync);
  }, [load, sync]);
  const save = async (entry) => {
    await put([{ img: null, body: "", gone: false, ...entry, at: new Date().toISOString(), dirty: true }]);
    await load();
    sync();
  };
  return { entries, state, save, remove: (e) => save({ id: e.id, kind: e.kind, day: e.day, gone: true }), sync };
}

/** Takes the copy out of the account. What is in this browser stays. */
export async function forgetCopy(db) {
  const { error } = await (await db()).from("entries").delete().not("id", "is", null);
  if (error) throw error;
  await put((await readAll()).map((e) => ({ ...e, dirty: true })));
}
