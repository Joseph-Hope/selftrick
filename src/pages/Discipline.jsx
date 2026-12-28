import { Link } from "react-router";
import { Choice, Heading, Page, Split } from "../components/ui.jsx";
import { times } from "../content/journeys.js";
import { addDays } from "../lib/engine.js";
import { isKept, promise } from "../lib/promise.js";
import { useStore } from "../lib/store.jsx";

const lessons = (n) => (n === 1 ? "1 lesson" : `${n} lessons`);

export default function Discipline() {
  const { s, set, today } = useStore();
  const p = { on: false, n: 1, when: times[0], ...s.promise };
  const change = (x) => set((y) => promise(y, x, today));
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const kept = days.filter((d) => s.kept.includes(d)).length;
  const name = (d) => new Date(`${d}T12:00:00`).toLocaleDateString("en", { weekday: "long" });
  return (
    <Page title="Discipline mode">
      <Heading sub="You decide the rule once. After that, the app helps you hold on to it.">Discipline mode</Heading>
      <Split>
        <div className="flex flex-col gap-5">
          <Choice label="Discipline mode" options={[[true, "On"], [false, "Off"]]} value={p.on} onPick={(on) => change({ on })} />
          <Choice label="I promise, every day" options={[1, 2, 3].map((n) => [n, lessons(n)])} value={p.n} onPick={(n) => change({ n })} />
          <Choice label="I do it in the" options={times.map((t) => [t, t.toLowerCase()])} value={p.when} onPick={(when) => change({ when })} />
          <p role="status" className="glass card text-[1.125rem] font-bold">
            {!p.on ? "It is off. Your feed works as usual." : isKept(s, today) ? "You kept your promise today. The videos are open." : `In the ${p.when.toLowerCase()}, I finish ${lessons(p.n)} before I watch any video in Today.`}
          </p>
          {p.on && <Link to="/today" className="btn sm:w-fit sm:px-12">Go to today</Link>}
        </div>
        <div className="flex flex-col gap-5">
          {s.kept.length > 0 && (
            <section className="glass card flex flex-col gap-3">
              <h2>{kept} of the last 7 days kept</h2>
              <ul className="grid grid-cols-7 gap-1.5">
                {days.map((d) => (
                  <li key={d} className="small flex flex-col items-center gap-1.5">
                    <span aria-hidden="true" className="size-8 rounded-full" style={{ border: `2px solid var(${s.kept.includes(d) ? "--mark" : "--line"})`, background: s.kept.includes(d) ? "var(--mark)" : "transparent" }} />
                    <span aria-hidden="true">{name(d)[0]}</span>
                    <span className="sr-only">{name(d)}: {s.kept.includes(d) ? "kept" : "no promise kept"}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section>
            <h2>How it works</h2>
            <ul className="soft mt-2 flex list-disc flex-col gap-1.5 pl-5">
              <li>Your lessons come first. The videos in Today open when your promise is kept.</li>
              <li>A missed day costs nothing. The next day starts fresh.</li>
              <li>Start small. A promise you keep teaches you more than a big one you break.</li>
              <li>You can change it or switch it off at any time.</li>
            </ul>
            <p className="small mt-3">Why it can help: research on self-control finds that willpower alone is a weak tool. Changing what is around you, and deciding ahead of time, often works better.</p>
          </section>
        </div>
      </Split>
    </Page>
  );
}
