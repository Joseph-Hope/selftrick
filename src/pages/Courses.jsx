import { Link, Navigate, useParams } from "react-router";
import Clips, { useForm } from "../components/Clips.jsx";
import { Bar, Heading, Page } from "../components/ui.jsx";
import { greats, topics } from "../content/greats.js";
import { useStore } from "../lib/store.jsx";
import { isLong, useClips } from "../lib/videos.js";

/** Everyone with at least one approved video of the chosen length, by topic. */
export function Courses() {
  const { s } = useStore();
  const clips = useClips();
  const [long, choice] = useForm();
  const list = Object.entries(greats)
    .map(([id, g]) => ({ id, ...g, clips: (clips ?? []).filter((v) => v.path === `by-${id}` && isLong(v) === long) }))
    .filter((g) => g.clips.length);
  return (
    <Page title="Courses">
      <Heading sub="Watch one, write a note, try it.">Courses</Heading>
      {choice}
      {!clips && <p role="status" className="soft">One moment</p>}
      {clips && !list.length && <p className="soft">{long ? "Long videos are being chosen. Come back soon." : "The first courses are being chosen. Come back soon."}</p>}
      {Object.entries(topics).map(([t, { warn }]) => {
        const some = list.filter((g) => g.topic === t);
        return some.length > 0 && (
          <section key={t}>
            <h2 className="big text-[1.9rem]!">{t}</h2>
            {warn && <p className="small">{warn}</p>}
            <ul className="rows mt-2">
              {some.map((g) => {
                const at = g.clips.filter((v) => s.seen.includes(v.id)).length;
                return (
                  <li key={g.id}>
                    <Link to={`${g.to ?? `/learn/${g.id}`}${long ? "?form=long" : ""}`} className="flex flex-col gap-1.5 py-3.5">
                      <span className="text-[1.0625rem] font-bold">{g.name}</span>
                      <span className="small">{g.line}</span>
                      <span className="small">{at} of {g.clips.length} watched</span>
                      <Bar at={at} of={g.clips.length} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </Page>
  );
}

export function Course() {
  const { id } = useParams();
  const clips = useClips();
  const g = Object.hasOwn(greats, id) ? greats[id] : null;
  if (!g) return <Navigate to="/learn" replace />;
  if (g.to) return <Navigate to={g.to} replace />;
  const { warn, ask } = topics[g.topic];
  const mine = clips?.filter((v) => v.path === `by-${id}`);
  return (
    <Page title={`Learn from ${g.name}`}>
      <Heading sub={g.line}>{g.name}</Heading>
      {warn && <p className="glass card">{warn}</p>}
      {!mine ? <p role="status" className="soft">One moment</p> : mine.length ? <Clips clips={mine} ask={g.ask ?? ask} /> : <p className="soft">No videos here yet.</p>}
      <p className="small">What they say is their view, not advice from Selftrick. Some of them also sell courses, tools or investments, so check before you pay for anything. Selftrick is not linked to or endorsed by anyone in these videos.</p>
      <Link to="/learn" className="link self-start">All courses</Link>
    </Page>
  );
}
