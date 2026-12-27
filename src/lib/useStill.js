import { useSyncExternalStore } from "react";
import { useStore } from "./store.jsx";

const query = matchMedia("(prefers-reduced-motion: reduce)");
const watch = (f) => (query.addEventListener("change", f), () => query.removeEventListener("change", f));

/** True when nothing should move by itself: the Calm setting, Do not disturb, or the device asks for less motion. */
export function useStill() {
  const reduced = useSyncExternalStore(watch, () => query.matches);
  return useStore().calm || reduced;
}
