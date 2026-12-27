import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { dayKey, defaults, openDay } from "./engine.js";

// Everything is kept in this browser until accounts arrive.
const KEY = "selftrick";
const Store = createContext(null);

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
  const [state, setState] = useState(() => openDay(read(), dayKey()));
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
    const wake = () => document.visibilityState === "visible" && setState((s) => openDay(s, dayKey()));
    const sync = (e) => e.key === KEY && setState(read());
    document.addEventListener("visibilitychange", wake);
    window.addEventListener("storage", sync);
    return () => {
      document.removeEventListener("visibilitychange", wake);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const { night, calm, letters, size } = state.prefs;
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
      saves,
      today: dayKey(),
      /** Change the state with a function, or with an object of new values. */
      set: (change) => setState((s) => (typeof change === "function" ? change(s) : { ...s, ...change })),
      pref: (change) => setState((s) => ({ ...s, prefs: { ...s.prefs, ...change } })),
      erase: () => setState(defaults),
    }),
    [state, saves],
  );
  return <Store.Provider value={value}>{children}</Store.Provider>;
}

export const useStore = () => useContext(Store);
