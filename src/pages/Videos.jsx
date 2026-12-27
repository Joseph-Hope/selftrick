import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router";
import { Heading, Page } from "../components/ui.jsx";
import Watch from "../components/Watch.jsx";
import { greatOf, greats } from "../content/greats.js";
import { paths } from "../content/paths.js";
import { useAccount } from "../lib/account.jsx";
import { decide, length, waiting } from "../lib/videos.js";

/** Where an admin chooses which outside videos people see. */
export default function Videos() {
  const { ready, admin, user } = useAccount();
  const [rows, setRows] = useState(null);
  const [watch, setWatch] = useState(null);
  const [note, setNote] = useState("");
  const load = useCallback(() => waiting().then(setRows).catch(() => setNote("The videos could not be loaded. Check your connection and open this page again.")), []);
  useEffect(() => {
    if (admin) load();
  }, [admin, load]);
  if (ready && !user)
    return (
      <Page title="Choose videos">
        <Heading sub="You are not signed in on this browser. Sign in with the email you use for Selftrick, then open this page again.">Choose videos</Heading>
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
  const groups = Object.entries(Object.groupBy(rows ?? [], (v) => `${v.path}:${v.lesson}${greatOf(v) ? v.status : ""}`)).filter(([, g]) => greats[greatOf(g[0])] ?? paths[g[0].path]?.lessons[g[0].lesson]);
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
    <Page title="Choose videos">
      <Heading sub="Found on YouTube each day. Videos from known people go in by themselves, and you can take any of them out with “No”. Lessons, fitness, food, law, scenes and sensitive titles wait here for you.">Choose videos</Heading>
      <p role="status" className={note ? "font-semibold" : "sr-only"}>{note}</p>
      {!rows && !note && <p className="soft">One moment</p>}
      {rows && !groups.length && <p className="soft">No suggestions yet. New ones arrive once a day.</p>}
      {list("Waiting for you", open)}
      {list("People see these now", done)}
      {watch && <Watch video={watch} onClose={() => setWatch(null)} />}
    </Page>
  );
}
