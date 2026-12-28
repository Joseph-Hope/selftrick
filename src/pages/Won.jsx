import { useEffect, useRef } from "react";
import { Link, Navigate } from "react-router";
import { Curve } from "../components/ui.jsx";
import { film, paths } from "../content/paths.js";
import { levelOf, streak, stretch, visible } from "../lib/engine.js";
import { useStore } from "../lib/store.jsx";

export default function Won() {
  const { s, today, quiet } = useStore();
  const head = useRef(null);
  useEffect(() => {
    document.title = "You can now | Selftrick";
    head.current?.focus();
  }, []);
  const l = s.last;
  if (!l) return <Navigate to="/today" replace />;
  const path = paths[l.id];
  const part = path && stretch(l.id, l.lesson);
  const at = part?.week ? part.n + 1 : path && levelOf(s, l.id);
  const can = l.kind === "focus" ? "start hard things" : l.kind === "film" ? film.can : path.lessons[l.lesson].can;
  const row = streak(s.active, today);
  const up = visible(s)[0];
  const upLesson = up && (up.kind === "film" ? film : paths[up.id].lessons[up.lesson]);
  return (
    <main className="hot relative min-h-dvh pb-32 lg:pb-12 lg:pl-60">
      <div aria-hidden="true" className="dots absolute inset-x-0 top-0 h-96 [mask-image:radial-gradient(circle_at_50%_45%,#000,transparent_65%)]" />
      <div className="relative mx-auto grid min-h-[calc(100dvh-8rem)] w-full max-w-[1100px] content-center items-center gap-8 px-6 pt-8 sm:px-10 lg:min-h-[calc(100dvh-3rem)] lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-4">
          <h1 ref={head} tabIndex={-1}>
            <span className="thin block text-[1.4rem] lg:text-[2rem]">{l.kind === "check" ? "You still can" : "You can now"}</span>
            <span className="huge rise mt-3 block text-balance text-[clamp(3.6rem,18vw,4.8rem)] lg:text-[6.5rem]">{can}</span>
          </h1>
          {s.prefs.streak && !quiet && row > 1 && <span className="sticker text-[1.0625rem]">{row} day streak</span>}
          {s.promise?.on && s.kept.includes(today) && <p className="font-bold">You kept your promise. Today’s videos are open.</p>}
        </div>
        <div className="flex flex-col gap-6">
          {path && <Curve shape="high" steps={part.of} at={at} label={`${at} of ${part.of} steps done in ${path.name}${part.week ? `, week ${part.week}` : ""}`} />}
          <section className="glass card">
            <p className="small font-bold">Next for you</p>
            <h2 className="text-[1.3rem]!">{up ? upLesson.title : "That is all for today"}</h2>
            <p className="soft">
              {!up ? "The next step arrives tomorrow." : up.id === l.id && up.kind === "next" ? "One step up, because you can do the last one." : up.kind === "film" ? "A long film. Watch any part you like." : `The next step in ${paths[up.id].name}.`}
            </p>
          </section>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <Link to="/today" className="btn flex-1">{up ? "Keep going" : "Finish"}</Link>
            <Link to="/progress" className="btn line flex-1">Stop for today</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
