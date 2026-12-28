import { useEffect, useRef, useState } from "react";
import { play } from "../lib/sound.js";
import { useStore } from "../lib/store.jsx";
import { useStill } from "../lib/useStill.js";
import { Icon } from "./ui.jsx";

const Rail = ({ icon, label, ...rest }) => (
  <button type="button" className="flex min-h-[66px] min-w-[58px] flex-col items-center gap-1 text-[13px] font-semibold text-white" {...rest}>
    <span className="glass round size-[46px]">
      <Icon name={icon} fill={icon === "today" || (icon === "like" && rest["aria-pressed"])} />
    </span>
    {label}
  </button>
);

/** Is this lesson the one on screen? Only that one moves. */
export function useInView(ref) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.6 });
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return seen;
}

/** A short motion lesson: three scenes that play in turn and can be paused. */
export function Motion({ lesson, slow, live, rail }) {
  const still = useStill();
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);
  const moving = live && !still && !paused;
  useEffect(() => {
    if (!moving) return;
    const t = setTimeout(() => setScene((n) => (n + 1) % 3), slow ? 7000 : 4200);
    return () => clearTimeout(t);
  }, [moving, scene, slow]);

  const [a, mid, b] = lesson.words;
  // Long words get smaller letters, so they always fit beside the buttons.
  const fit = (w) => `min(calc(${(100 / Math.max(w.length, 4)).toFixed(1)}cqw * var(--fit)), 32cqh)`;
  return (
    <>
      <div style={{ containerType: "size" }} className="absolute inset-0 right-16 left-0 lg:right-20">
        <div key={scene} className="flex h-full flex-col justify-center gap-3">
          {scene === 0 ? (
            <p>
              <span className="huge rise block whitespace-nowrap" style={{ fontSize: fit(a) }}>{a}</span>{" "}
              <span className="rise my-2.5 block [animation-delay:0.15s]">
                <span className="sticker text-xl lg:text-3xl">{mid}</span>
              </span>{" "}
              <span className="huge rise block whitespace-nowrap text-(--warm) [animation-delay:0.3s]" style={{ fontSize: fit(b) }}>{b}</span>
            </p>
          ) : (
            <p className="big rise text-[min(14cqw,15cqh,4.5rem)] leading-none!">{lesson.say[scene - 1]}</p>
          )}
        </div>
      </div>
      <div className="absolute right-0 bottom-1 flex flex-col gap-2">
        {still ? (
          <Rail icon="next" label="Next" aria-label="Next scene" onClick={() => setScene((scene + 1) % 3)} />
        ) : (
          <Rail icon={paused ? "today" : "pause"} label={paused ? "Play" : "Pause"} onClick={() => setPaused(!paused)} />
        )}
        {rail}
      </div>
      <div aria-hidden="true" className="absolute bottom-0 left-0 flex w-28 gap-1">
        {[0, 1, 2].map((i) => (
          <span key={i} className={`h-1 flex-1 rounded-full ${i <= scene ? "bg-white" : "bg-white/35"}`} />
        ))}
      </div>
    </>
  );
}

const IN = 4;
const OUT = 6; // ten seconds together, about six slow breaths a minute

/** A circle to breathe with. It starts only when asked, and stops after two minutes. */
export function Breathe({ rail }) {
  const still = useStill();
  const [t, setT] = useState(-1); // seconds since the start, or -1 when it is not running
  const on = t >= 0;
  useEffect(() => {
    if (!on) return;
    const tick = setInterval(() => setT((x) => (x >= 119 ? -1 : x + 1)), 1000);
    return () => clearInterval(tick);
  }, [on]);
  const at = t % (IN + OUT);
  const inward = on && at < IN;
  const left = inward ? IN - at : IN + OUT - at;
  return (
    <>
      <div className="absolute inset-0 right-16 grid place-items-center lg:right-20" style={{ containerType: "size" }}>
        <div className="relative grid aspect-square w-[min(86cqw,92cqh)] place-items-center">
          <span aria-hidden="true" className="absolute inset-0 rounded-full border-2 border-white/35" />
          <span aria-hidden="true" className="absolute inset-0 rounded-full bg-(--hot)/75" style={{ transform: `scale(${still ? 0.7 : inward ? 0.96 : 0.5})`, transition: still ? "none" : `transform ${inward ? IN : on ? OUT : 1}s ease-in-out` }} />
          <p className="relative text-center font-bold">
            <span role="status" className="block text-[1.4rem] lg:text-3xl">{!on ? "Ready" : inward ? "Breathe in" : "Breathe out"}</span>
            {on && <span aria-hidden="true" className="block text-4xl tabular-nums">{left}</span>}
          </p>
        </div>
      </div>
      <div className="absolute right-0 bottom-1 flex flex-col gap-2">
        <Rail icon={on ? "pause" : "today"} label={on ? "Stop" : "Start"} onClick={() => setT(on ? -1 : 0)} />
        {rail}
      </div>
    </>
  );
}

const WHITE = ["C", "D", "E", "F", "G"];

/** A small piano. The key to press next lights up, and the lesson can play itself. */
export function Piano({ lesson, slow, rail }) {
  const { sound } = useStore();
  const still = useStill();
  const [hit, setHit] = useState(0);
  const [demo, setDemo] = useState(null);
  const timers = useRef([]);
  const done = hit >= lesson.notes.length;
  const next = demo ?? (done ? null : lesson.notes[hit]);
  const stop = () => {
    timers.current.forEach(clearTimeout);
    setDemo(null);
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const hear = () => {
    stop();
    const beat = slow ? 1100 : 600;
    timers.current = lesson.notes.flatMap((n, i) => [
      setTimeout(() => { setDemo(n); if (sound) play(n); }, i * beat),
      setTimeout(() => setDemo(""), i * beat + beat * 0.8),
    ]);
    timers.current.push(setTimeout(() => setDemo(null), lesson.notes.length * beat));
  };
  const tap = (n) => {
    stop();
    if (sound) play(n);
    if (done) setHit(n === lesson.notes[0] ? 1 : 0);
    else if (n === lesson.notes[hit]) setHit(hit + 1);
  };

  return (
    <>
      <div role="group" aria-label="Piano keys" className="absolute inset-y-0 -left-6 right-20 flex gap-[3px] lg:left-0">
        {WHITE.map((n) => {
          const on = next === n;
          const finished = done && demo === null && lesson.notes.includes(n);
          return (
            <button
              key={n}
              type="button"
              aria-label={`${n}${on && demo === null ? ", play this next" : ""}`}
              onClick={() => tap(n)}
              className={`flex min-w-0 flex-1 items-end justify-center rounded-b-[10px] pb-3.5 text-2xl font-extrabold text-[#1a0c07] ${on && !still && demo === null ? "press" : ""}`}
              style={{ background: on ? "linear-gradient(180deg, #fff 35%, var(--hot))" : finished ? "var(--hot)" : "linear-gradient(180deg, #f3e6df, #fff 30%)" }}
            >
              {n}
            </button>
          );
        })}
        {[1, 2, 4].map((i) => (
          <span key={i} aria-hidden="true" className="absolute top-0 h-[58%] w-[12.5%] -translate-x-1/2 rounded-b-lg bg-linear-to-b from-black to-[#2b1a14] shadow-[0_8px_14px_rgb(0_0_0/0.45)]" style={{ left: `${i * 20}%` }} />
        ))}
      </div>
      <p role="status" className="sr-only">
        {done ? "You played it." : hit ? `${hit} of ${lesson.notes.length} notes` : ""}
      </p>
      <div className="absolute right-0 bottom-1 flex flex-col gap-2">
        <Rail icon="hear" label="Hear it" onClick={hear} />
        {rail}
      </div>
    </>
  );
}

export { Rail };
