import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import { Heading, Page } from "../components/ui.jsx";
import Watch from "../components/Watch.jsx";
import { greatOf, greats, topics } from "../content/greats.js";
import { paths } from "../content/paths.js";
import { useAccount } from "../lib/account.jsx";
import { channels, decide, length, reportCounts, switchChannel, waiting } from "../lib/videos.js";

const whys = { unsafe: "wrong or unsafe", upsetting: "upsetting", unfit: "does not fit" };

/** Where an admin switches channels on or off and looks at reported videos. */
export default function Videos() {
  const { ready, admin, user } = useAccount();
  const [rows, setRows] = useState(null);
  const [on, setOn] = useState({});
  const [counts, setCounts] = useState([]);
  const [watch, setWatch] = useState(null);
  const [note, setNote] = useState("");
  const load = useCallback(() => Promise.all([waiting(), channels(), reportCounts()]).then(([v, c, r]) => { setRows(v); setOn(c); setCounts(r); }).catch(() => setNote("The videos could not be loaded. Check your connection and open this page again.")), []);
  useEffect(() => {
    if (admin) load();
  }, [admin, load]);
  if (ready && !user)
    return (
      <Page title="Channels and videos">
        <Heading sub="You are not signed in on this browser. Sign in with the email you use for Selftrick, then open this page again.">Channels and videos</Heading>
        <Link to="/account" className="btn sm:w-fit sm:px-12">Sign in</Link>
      </Page>
    );
  if (ready && admin === false) return <Navigate to="/you" replace />;

  const choose = async (v, status, said) => {
    try {
      // A lesson shows one video, so choosing a new one puts the old one back in the list. A person can have many.
      const before = !greatOf(v) && status === "approved" && rows.find((r) => r.status === "approved" && r.path === v.path && r.lesson === v.lesson);
      if (before) await decide(before.id, "suggested");
      await decide(v.id, status);
      setNote(said);
    } catch {
      setNote("That was not saved. Try again.");
    }
    load();
  };
  const flip = async (id, name) => {
    try {
      await switchChannel(id, !on[id]);
      setNote(on[id] ? `${name} is off. Nobody sees its videos.` : `${name} is on. New videos arrive with the next daily search.`);
    } catch {
      setNote("That was not saved. Try again.");
    }
    load();
  };
  const reported = (rows ?? []).filter((v) => v.status === "reported");
  const groups = Object.entries(Object.groupBy((rows ?? []).filter((v) => v.status !== "reported"), (v) => `${v.path}:${v.lesson}${greatOf(v) ? v.status : ""}`)).filter(([, g]) => greats[greatOf(g[0])] ?? paths[g[0].path]?.lessons[g[0].lesson]);
  const open = groups.filter(([, g]) => !g.some((v) => v.status === "approved"));
  const done = groups.filter(([, g]) => g.some((v) => v.status === "approved"));

  const list = (title, some) =>
    some.length > 0 && (
      <section className="flex flex-col gap-6">
        <h2 className="big text-[1.9rem]!">{title}</h2>
        {some.map(([key, g]) => (
          <section key={key} className="border-b border-(--line) pb-5">
            <p className="small">{greatOf(g[0]) ? "Learn from the greats" : `${paths[g[0].path].name}, step ${g[0].lesson + 1}`}</p>
            <h3 className="text-lg font-bold">{greats[greatOf(g[0])]?.name ?? paths[g[0].path].lessons[g[0].lesson].title}</h3>
            <ul className="mt-2 flex flex-col gap-4">
              {g.map((v) => (
                <li key={v.id} className="glass card flex flex-col gap-3 lg:flex-row lg:items-center">
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold break-words">{v.title}</span>
                    <span className="small">{v.channel}, {length(v.seconds)}{v.status === "approved" && ". People see this one."}</span>
                  </span>
                  <span className="flex flex-wrap gap-2">
                    <button type="button" className="chip" aria-label={`Watch ${v.title}`} onClick={() => setWatch(v)}>Watch</button>
                    {v.status !== "approved" && <button type="button" className="chip" aria-label={`Use ${v.title}`} onClick={() => choose(v, "approved", "Saved. People can see it now.")}>Use it</button>}
                    <button type="button" className="chip" aria-label={`Remove ${v.title}`} onClick={() => choose(v, "rejected", "Removed. It will not be suggested again.")}>No</button>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>
    );
  return (
    <Page title="Channels and videos">
      <Heading sub="You choose channels, not single videos. New videos from a channel that is on go in by themselves each day. Risky titles are left out, and a reported video is hidden until you look.">Channels and videos</Heading>
      <p role="status" className={note ? "font-semibold" : "sr-only"}>{note}</p>
      {!rows && !note && <p className="soft">One moment</p>}
      {rows && (
        <section>
          <h2 className="big text-[1.9rem]!">Reported</h2>
          {!reported.length && <p className="soft">Nothing is reported.</p>}
          <ul className="mt-2 flex flex-col gap-4">
            {reported.map((v) => (
              <li key={v.id} className="glass card flex flex-col gap-3">
                <span className="font-bold break-words">{v.title}</span>
                <span className="small">{v.channel}. {counts.filter((c) => c.video === v.id).map((c) => `${c.n} said ${whys[c.why]}`).join(", ")}</span>
                <span className="flex flex-wrap gap-2">
                  <button type="button" className="chip" aria-label={`Watch ${v.title}`} onClick={() => setWatch(v)}>Watch</button>
                  <button type="button" className="chip" aria-label={`Put back ${v.title}`} onClick={() => choose(v, "approved", "It is back. A new report will not hide it again.")}>Put it back</button>
                  <button type="button" className="chip" aria-label={`Take out ${v.title}`} onClick={() => choose(v, "rejected", "Taken out. It will not come back.")}>Take it out</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {rows && (
        <section>
          <h2 className="big text-[1.9rem]!">Channels</h2>
          {Object.keys(topics).map((t) => (
            <section key={t} className="mt-4">
              <h3 className="text-lg font-bold">{t}</h3>
              <ul className="rows">
                {Object.entries(greats).filter(([, g]) => g.topic === t).map(([id, g]) => (
                  <li key={id} className="flex items-center gap-4 py-3">
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold">{g.name}</span>
                      <Link to={g.to ?? `/learn/${id}`} aria-label={`See the videos from ${g.name}`} className="link small inline-flex items-center">{rows.filter((v) => greatOf(v) === id && v.status === "approved").length} in Courses</Link>
                    </span>
                    <button type="button" className="chip" aria-pressed={Boolean(on[id])} aria-label={g.name} onClick={() => flip(id, g.name)}>{on[id] ? "On" : "Off"}</button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </section>
      )}
      {groups.length > 0 && (
        <details>
          <summary className="cursor-pointer text-lg font-bold">Look at single videos</summary>
          <div className="mt-4 flex flex-col gap-8">
            {list("In the app", done)}
            {list("Other choices for lessons", open)}
          </div>
        </details>
      )}
      {watch && <Watch video={watch} onClose={() => setWatch(null)} />}
    </Page>
  );
}
