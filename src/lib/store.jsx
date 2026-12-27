import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { dayKey, defaults, isQuiet, openDay } from "./engine.js";

// Everything is kept in this browser. Signing in adds a copy in the person's account: see account.jsx.
const KEY = "selftrick";
const Store = createContext(null);

// States the app made by itself, such as opening a new day. They are not changes the person made.
const automatic = new WeakSet();
const auto = (s) => (automatic.add(s), s);
export const isAutomatic = (s) => automatic.has(s);
const open = (s) => {
  const next = openDay(s, dayKey());
  return next === s ? s : auto(next);
};

function read() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved?.v === defaults.v) return { ...defaults, ...saved, prefs: { ...defaults.prefs, ...saved.prefs } };
  } catch {
    /* Nothing saved, or it cannot be read. Start fresh. */
  }
  return defaults;
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => auto(openDay(read(), dayKey())));
  const [saves, setSaves] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
      setSaves(true);
    } catch {
      setSaves(false);
    }
  }, [state]);

  // A new day can start while the app is open, and a second tab can change things.
  useEffect(() => {
    const wake = () => document.visibilityState === "visible" && setState(open);
    const sync = (e) => e.key === KEY && setState(auto(read()));
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("storage", sync);
    return () => {
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // Do not disturb can start and end by itself while the app is open.
  const [, look] = useState(0);
  const { quiet: mode } = state.prefs;
  useEffect(() => {
    if (mode !== "hours") return;
    const t = setInterval(() => look((n) => n + 1), 20000);
    return () => clearInterval(t);
  }, [mode]);
  const quiet = isQuiet(state.prefs);

  const { night, letters, size } = state.prefs;
  const calm = state.prefs.calm || quiet;
  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    const paint = () => {
      const dark = night ?? system.matches;
      const d = document.documentElement;
      d.dataset.theme = dark ? "night" : "day";
      d.dataset.motion = calm ? "calm" : "full";
      d.dataset.letters = letters;
      d.dataset.size = size > 1 ? "large" : "regular";
      d.style.fontSize = `${size * 100}%`;
      document.querySelector('meta[name="theme-color"]').content = dark ? "#08060d" : "#c8240d";
    };
    paint();
    system.addEventListener("change", paint);
    return () => system.removeEventListener("change", paint);
  }, [night, calm, letters, size]);

  const value = useMemo(
    () => ({
      s: state,
      quiet, // Do not disturb is on now
      calm, // nothing moves by itself
      sound: state.prefs.sound && !quiet,
      saves,
      today: dayKey(),
      /** Change the state with a function, or with an object of new values. */
      set: (change) => setState((s) => (typeof change === "function" ? change(s) : { ...s, ...change })),
      pref: (change) => setState((s) => ({ ...s, prefs: { ...s.prefs, ...change } })),
      /** Show a state that came from the account. */
      adopt: (next) => setState(open(auto(next))),
      erase: () => setState(auto(defaults)),
    }),
    [state, saves, quiet, calm],
  );
  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export const useStore = () => useContext(Store);
