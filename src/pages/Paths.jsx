import { Link, Navigate, useNavigate, useParams } from "react-router";
import Clips from "../components/Clips.jsx";
import { Curve, Heading, Icon, Page, Split } from "../components/ui.jsx";
import { journeys } from "../content/journeys.js";
import { buffett, film, paths, skillIds } from "../content/paths.js";
import { feedPaths, itemKey, journeyOf, journeyWeek, levelOf, refill } from "../lib/engine.js";
import { useStore } from "../lib/store.jsx";
import { useClips } from "../lib/videos.js";

const widths = { piano: "125%", invest: "100%", rich: "66%", business: "92%", health: "78%", people: "66%" };

/** Put one path at the front of today's feed. */
const front = (id, today) => (x) => {
  const joined = feedPaths(x).includes(id) ? x : { ...x, picks: [...x.picks, id] };
  const next = { id, lesson: levelOf(joined, id), kind: "next" };
  const queue = [next, ...joined.day.queue.filter((i) => itemKey(i) !== itemKey(next))];
  return { ...joined, day: { ...joined.day, date: today, queue } };
};

export function Paths() {
  const { s, today } = useStore();
  const mine = feedPaths(s);
  const j = journeyOf(s);
  return (
    <Page title="My paths">
      <Heading>My paths</Heading>
      {j ? (
        <Link to="/journey" className="flex flex-col gap-1 rounded-[18px] bg-(--btn) px-5 py-4 text-(--btnink)">
          <span className="text-[0.9375rem]">My journey, week {journeyWeek(s, today)} of 9</span>
          <span className="text-[1.4rem] font-bold" style={{ fontStretch: "110%" }}>{j.title}</span>
        </Link>
      ) : (
        <Link to="/problem" className="btn line sm:w-fit">Start a nine-week journey</Link>
      )}
      <Split>
        <div className="rows">
          {[...skillIds].sort((a, b) => mine.includes(b) - mine.includes(a)).map((id) => {
            const p = paths[id];
            const at = levelOf(s, id);
            const on = mine.includes(id);
            return (
              <Link key={id} to={`/paths/${id}`} className="flex items-center gap-4 py-3.5">
                <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className={`text-[2.6rem] leading-[0.95] font-bold tracking-[-0.035em] ${on ? "" : "text-(--soft)"}`} style={{ fontStretch: widths[id], fontFamily: "var(--display)" }}>{p.name}</span>
                  <span className="small">{!on ? p.line : at >= p.lessons.length ? "All steps done" : `Now: ${p.lessons[at].title}`}</span>
                  <span aria-hidden="true" className="h-[5px] rounded-full" style={{ background: `linear-gradient(90deg, var(--mark) ${(at / p.lessons.length) * 100}%, var(--line) 0)` }} />
                </span>
                <span className="round size-10 border-[1.5px] border-current">
                  <Icon name="next" size={18} />
                </span>
              </Link>
            );
          })}
        </div>
        <section className="flex flex-col gap-3">
          <h2 className="big text-[1.9rem]!">Learn from the greats</h2>
          <Link to="/learn" className="flex flex-col gap-1 rounded-[18px] bg-(--btn) px-5 py-4 text-(--btnink)">
            <span className="text-xl font-bold" style={{ fontStretch: "110%" }}>Courses</span>
            <span>Short and long videos on business, speaking, fitness, law and more</span>
          </Link>
          <Link to="/cards" className="flex flex-col gap-1 rounded-[18px] border-[1.5px] border-(--edge) px-5 py-4">
            <span className="text-xl font-bold" style={{ fontStretch: "110%" }}>Flash cards</span>
            <span className="soft">Remember what you learned, or make your own</span>
          </Link>
          <Link to="/games" className="flex flex-col gap-1 rounded-[18px] border-[1.5px] border-(--edge) px-5 py-4">
            <span className="text-xl font-bold" style={{ fontStretch: "110%" }}>Mind games</span>
            <span className="soft">Chess, pairs, memory and money sums</span>
          </Link>
          <Link to="/buffett" className="flex flex-col gap-1 rounded-[18px] border-[1.5px] border-(--edge) px-5 py-4">
            <span className="text-xl font-bold" style={{ fontStretch: "110%" }}>Warren Buffett</span>
            <span className="soft">Patience, value and owning good businesses</span>
          </Link>
          <a href={film.url} target="_blank" rel="noreferrer" className="flex flex-col gap-1 rounded-[18px] border-[1.5px] border-(--edge) px-5 py-4">
            <span className="text-xl font-bold" style={{ fontStretch: "110%" }}>{film.title}</span>
            <span className="soft">Full films at {film.owner}, in a new tab</span>
          </a>
        </section>
      </Split>
    </Page>
  );
}

export function Path() {
  const { id } = useParams();
  const { s, set, today } = useStore();
  const go = useNavigate();
  const p = paths[id];
  if (!p || p.journey) return <Navigate to="/paths" replace />;
  const at = levelOf(s, id);
  const all = p.lessons.length;
  const picked = s.picks.includes(id);
  return (
    <Page title={p.name}>
      <header className="flex flex-col gap-2">
        <h1 tabIndex={-1} className="big title" style={{ fontStretch: widths[id] }}>{p.name}</h1>
        <p className="soft">{at} of {all} steps done</p>
      </header>
      <Split>
        <div className="flex flex-col gap-8">
          <Curve shape="high" steps={all} at={at} label={`${at} of ${all} steps done`} />
          <section className="glass card flex flex-col gap-2">
            <h2>How it follows you</h2>
            <p className="soft"><strong className="text-(--ink)">{p.lessons[0].did ? "I did it" : "I can do it"}</strong> opens the next step.</p>
            <p className="soft"><strong className="text-(--ink)">Not yet</strong> brings the same step back, slower.</p>
            {!p.lessons[0].did && <p className="soft"><strong className="text-(--ink)">Days later</strong> a quick check shows if it stuck.</p>}
          </section>
        </div>
        <div className="flex flex-col gap-5">
          <ol className="rows">
            {p.lessons.map((l, i) => (
              <li key={l.title} className="flex items-center gap-3.5 py-3">
                <span className={`flex-1 text-[1.0625rem] ${i === at ? "font-bold" : ""}`}>{l.title}</span>
                <span className={`rounded-full px-3 py-1 text-sm font-bold ${i === at ? "bg-(--btn) text-(--btnink)" : "text-(--soft)"}`}>{i < at ? "Done" : i === at ? "Now" : "Later"}</span>
              </li>
            ))}
          </ol>
          {at < all ? (
            <button type="button" className="btn" onClick={() => { set(front(id, today)); go("/today"); }}>
              {at ? "Continue" : "Start this path"}
            </button>
          ) : (
            <p className="soft">You finished every step here. More are being made.</p>
          )}
          {picked && (
            <button type="button" className="btn line" onClick={() => set((x) => refill({ ...x, picks: x.picks.filter((y) => y !== id) }, today))}>
              Take it out of my feed
            </button>
          )}
          {!picked && feedPaths(s).includes(id) && <p className="small">This path is in your feed because it goes with your {journeys[s.problem].name.toLowerCase()} journey.</p>}
        </div>
      </Split>
    </Page>
  );
}

export function Buffett() {
  const clips = (useClips() ?? []).filter((v) => v.path === "by-buffett");
  const { s, set, today } = useStore();
  const go = useNavigate();
  const finished = levelOf(s, "invest") >= paths.invest.lessons.length;
  return (
    <Page title="Learn from Warren Buffett">
      <h1 tabIndex={-1}>
        <span className="thin block text-[2rem]">Learn from</span>
        <span className="huge mt-1 block text-[clamp(4.6rem,20vw,8rem)]">Warren Buffett</span>
      </h1>
      <Split>
        <div>
          <p className="soft mb-4 text-[1.0625rem]">His ideas from shareholder letters and public meetings, one at a time.</p>
          <ol className="rows">
            {buffett.map((x) => (
              <li key={x.title} className="py-3">
                <span className="block text-[1.0625rem] font-bold">{x.title}</span>
                <span className="small">{x.text}</span>
              </li>
            ))}
          </ol>
          {clips.length > 0 && (
            <section className="mt-8">
              <h2>Videos</h2>
              <Clips clips={clips} />
            </section>
          )}
        </div>
        <div className="flex flex-col gap-3">
          {!finished && (
            <button type="button" className="btn" onClick={() => { set(front("invest", today)); go("/today"); }}>
              {levelOf(s, "invest") ? "Continue investing" : "Start with price and value"}
            </button>
          )}
          <a className="btn line" href={film.url} target="_blank" rel="noreferrer">Watch the full meetings at {film.owner}</a>
          <p className="small mt-2">Selftrick is not linked to or endorsed by Warren Buffett, Berkshire Hathaway or CNBC. These lessons explain ideas and never tell you what to buy.</p>
        </div>
      </Split>
    </Page>
  );
}
