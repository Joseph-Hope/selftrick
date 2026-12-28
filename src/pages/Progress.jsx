import { Link } from "react-router";
import { Flame, Heading, Page, RowLink, Split } from "../components/ui.jsx";
import { paths } from "../content/paths.js";
import { addDays, streak, week } from "../lib/engine.js";
import { useStore } from "../lib/store.jsx";

const Stat = ({ n, children }) => (
  <li className="flex items-center gap-4 py-3">
    <span className="huge min-w-12 text-[3rem]">{n}</span>
    <span className="text-[1.0625rem] leading-snug">{children}</span>
  </li>
);
const many = (n, one, more) => (n === 1 ? one : more);

export default function Progress() {
  const { s, today } = useStore();
  const row = streak(s.active, today);
  const { days, restsLeft } = week(s.active, today);
  const due = Object.entries(s.learned).sort((a, b) => a[1].due.localeCompare(b[1].due))[0];
  const cans = [...s.wins].reverse();
  const nameOf = (d) => new Date(`${d}T12:00:00`).toLocaleDateString("en", { weekday: "long" });
  return (
    <Page title="Progress">
      <Heading sub={cans.length ? undefined : "Finish one lesson and it will show here."}>{cans.length ? "Look what you can do now" : "Your first step will show here"}</Heading>
      {!cans.length && <Link to="/today" className="btn sm:w-fit sm:px-12">Go to today</Link>}
      <Split>
        <div className="flex flex-col gap-6">
          {(cans.length > 0 || s.sessions > 0 || s.seen.length > 0) && (
            <ul className="rows">
              <Stat n={cans.length}>{many(cans.length, "step you finished", "steps you finished")}</Stat>
              <Stat n={s.checks}>{many(s.checks, "lesson you came back to and still knew", "lessons you came back to and still knew")}</Stat>
              {s.seen.length > 0 && <Stat n={s.seen.length}>{many(s.seen.length, "short video you watched", "short videos you watched")}</Stat>}
              <Stat n={s.sessions}>{many(s.sessions, "time you worked with the companion", "times you worked with the companion")}</Stat>
            </ul>
          )}
          {s.prefs.streak && (
            <section className="glass card flex flex-col gap-3.5">
              <h2 className="flex items-center gap-2"><Flame />{row ? `${row} day streak` : "Your streak starts with one lesson"}</h2>
              <ul className="grid grid-cols-7 gap-1.5">
                {days.map((d) => (
                  <li key={d.date} className="small flex flex-col items-center gap-1.5">
                    <span aria-hidden="true" className="size-8 rounded-full" style={{ border: `2px solid var(${d.future || d.before ? "--line" : "--mark"})`, background: d.on ? "var(--mark)" : "transparent" }} />
                    <span aria-hidden="true" className={d.today ? "font-bold text-(--ink)" : ""}>{nameOf(d.date)[0]}</span>
                    <span className="sr-only">{nameOf(d.date)}: {d.on ? "active" : d.future ? "still to come" : d.today ? "today" : d.before ? "before you started" : "rest day"}</span>
                  </li>
                ))}
              </ul>
              <p className="soft">Two rest days a week keep your streak. You have {restsLeft} left this week.</p>
            </section>
          )}
          <div className="rows">
            <RowLink to="/learn" title="My courses" text="How far you are in each one" />
            <RowLink to="/journal" title="Journal and photos" text="Write about your day, or take a picture of your progress" />
            <RowLink to="/notes" title="My notes" text="What you wrote on lessons and videos" />
          </div>
          {due && (
            <section>
              <h2>Ready to check again</h2>
              <p className="soft">“{paths[due[0].split(":")[0]].lessons[due[0].split(":")[1]].title}” comes back {due[1].due <= addDays(today, 1) ? "tomorrow or sooner" : `on ${nameOf(due[1].due)}`} for a quick check.</p>
            </section>
          )}
        </div>
        {cans.length > 0 && (
          <section>
            <h2>I can now...</h2>
            <ul className="rows mt-2">
              {cans.slice(0, 12).map((w, i) => (
                <li key={i} className="flex justify-between gap-4 py-2.5">
                  <span>{paths[w.id].lessons[w.lesson].can}</span>
                  <span className="small shrink-0">{paths[w.id].name}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </Split>
    </Page>
  );
}
