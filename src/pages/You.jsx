import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Choice, Heading, Page, RowLink, Split } from "../components/ui.jsx";
import { helpline } from "../content/journeys.js";
import { film, paths } from "../content/paths.js";
import { levelOf, refill } from "../lib/engine.js";
import { accountsOn, useAccount } from "../lib/account.jsx";
import { clearJournal, readAll } from "../lib/journal.js";
import { useStore } from "../lib/store.jsx";

const onOff = [[true, "On"], [false, "Off"]];

async function download(state) {
  const journal = (await readAll().catch(() => [])).filter((e) => !e.gone).map(({ dirty, ...e }) => e);
  const url = URL.createObjectURL(new Blob([JSON.stringify({ ...state, journal }, null, 2)], { type: "application/json" }));
  Object.assign(document.createElement("a"), { href: url, download: "selftrick-my-data.json" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function You() {
  const { s, set, pref, today, erase, saves, quiet } = useStore();
  const { user, admin } = useAccount();
  const go = useNavigate();
  const [sure, setSure] = useState(false);
  return (
    <Page title="You">
      <Heading>You</Heading>
      {!saves && <p role="alert" className="glass card font-semibold">This browser is not saving your changes. It may be full, or in private mode. Download your data to keep it.</p>}
      <Split>
        <div className="flex flex-col gap-5">
          <Choice label="Lessons in my feed each day" options={[[3, "3"], [6, "6"]]} value={s.prefs.perDay} onPick={(perDay) => set((x) => refill({ ...x, prefs: { ...x.prefs, perDay } }, today))} />
          <Choice label="Daily streak" options={onOff} value={s.prefs.streak} onPick={(streak) => pref({ streak })} />
          <Quiet p={s.prefs} pref={pref} on={quiet} />
        </div>
        <div className="rows">
          {accountsOn && <RowLink to="/account" title={user ? "My account" : "Save my progress"} text={user ? `Signed in as ${user.email}` : "Keep it safe and use it on another device"} />}
          {admin && <RowLink to="/videos" title="Channels and videos" text="Only you see this. Switch channels on or off, and check reports" />}
          {admin && <RowLink to="/totals" title="Totals" text="Only you see this. How many people use each course" />}
          <RowLink to="/journal" title="Journal and photos" text="Write about your day, or take a picture of your progress" />
          <RowLink to="/notes" title="My notes" text="Everything you wrote on lessons and videos" />
          <RowLink to="/discipline" title="Discipline mode" text={s.promise?.on ? "On. Your lessons come before the videos" : "Make a daily promise. Your lessons come before the videos"} />
          <RowLink to="/adhd" title="ADHD mode" text="Body doubling, tiny starts and less on the screen" />
          <RowLink to="/you/look" title="Look, text and sound" text="Colours, letters, text size and movement" />
          <RowLink to="/you/feed" title="What my feed knows" text="See and clear the choices it learns from" />
          <RowLink to="/privacy" title="Privacy" text="What is kept, where it is and how to remove it" />
          <RowLink onClick={() => download(s)} title="Download everything" text="One file with your paths, wishes, notes, journal and history" />
          {!user && <RowLink onClick={() => setSure(true)} title="Delete everything" text="Removes all of it from this browser" />}
          {sure && !user && (
            <div role="alert" className="flex flex-col gap-3 py-4">
              <p className="font-semibold">Delete all your progress, notes, wishes and journal? This cannot be undone.</p>
              <div className="flex flex-wrap gap-2.5">
                <button type="button" className="btn" onClick={() => { clearJournal().catch(() => {}); erase(); go("/", { replace: true }); }}>Delete everything</button>
                <button type="button" className="btn line" onClick={() => setSure(false)}>Keep it</button>
              </div>
            </div>
          )}
        </div>
      </Split>
      <p className="small max-w-2xl">Selftrick is not an emergency service. If you may be in danger, contact your local emergency number or someone you trust. You can also <a href={helpline} target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4">find a free helpline</a>.</p>
    </Page>
  );
}

/** Do not disturb. A website cannot silence the phone, so it says how to do that too. */
const Quiet = ({ p, pref, on }) => (
  <div className="flex flex-col gap-3">
    <Choice label="Do not disturb" options={[["off", "Off"], ["on", "On"], ["hours", "Set hours"]]} value={p.quiet} onPick={(quiet) => pref({ quiet })} />
    {p.quiet === "hours" && (
      <div className="flex gap-3">
        {[["quietFrom", "From"], ["quietTo", "Until"]].map(([key, label]) => (
          <label key={key} className="flex flex-1 flex-col gap-1.5 font-bold">
            {label}
            <input type="time" className="field font-normal" value={p[key]} onChange={(e) => e.target.value && pref({ [key]: e.target.value })} />
          </label>
        ))}
      </div>
    )}
    <p role="status" className="small">{p.quiet === "off" ? "Turn it on for only your lessons: no app sounds, movement, streak or videos in Today." : on ? "It is on now. Today shows only your lessons, with no app sounds or movement." : "It is off now and starts by itself at the time you set."}</p>
    <details>
      <summary className="min-h-11 cursor-pointer content-center text-[0.9375rem] font-bold">Silence other apps too</summary>
      <p className="soft">Selftrick never sends notifications, and it cannot silence other apps. Your phone can:</p>
      <ul className="soft mt-2 flex list-disc flex-col gap-1.5 pl-5">
        <li>iPhone: swipe down from the top right corner, tap Focus, then Do Not Disturb.</li>
        <li>Android: swipe down from the top with two fingers, then tap Do Not Disturb. Some phones call it Modes.</li>
      </ul>
    </details>
  </div>
);

export function Look() {
  const { s, pref } = useStore();
  const p = s.prefs;
  const gentle = p.tone === "gentle";
  const night = p.night ?? document.documentElement.dataset.theme === "night";
  return (
    <Page title="Make it yours">
      <Heading>Make it yours</Heading>
      <Split>
        <div className="flex flex-col gap-5">
          <Choice label="Colours" options={[[false, "Day"], [true, "Night"]]} value={night} onPick={(v) => pref({ night: v })} />
          <Choice label="Movement" options={[[false, "Full"], [true, "Calm"]]} value={p.calm} onPick={(calm) => pref({ calm })} />
          <Choice label="Letters" options={[["standard", "Standard"], ["easy", "Easy reading"]]} value={p.letters} onPick={(letters) => pref({ letters })} />
          <Choice label="Text size" options={[[1, "Regular"], [1.15, "Large"], [1.3, "Larger"]]} value={p.size} onPick={(size) => pref({ size })} />
        </div>
        <div className="flex flex-col gap-5">
          <Choice label="Sound" options={onOff} value={p.sound} onPick={(sound) => pref({ sound })} />
          <Choice label="How Selftrick talks to me" options={[["gentle", "Gently"], ["direct", "Straight to the point"]]} value={p.tone} onPick={(tone) => pref({ tone })} />
          <p aria-live="polite" className="soft">{gentle ? "Here is one small lesson. It is fine to leave it for another day." : "Next lesson: one minute. Do it or skip it."}</p>
          <Link to={s.started ? "/today" : "/"} className="btn">{s.started ? "Back to my feed" : "Back"}</Link>
        </div>
      </Split>
    </Page>
  );
}

export function FeedKnows() {
  const { s, set, pref, today } = useStore();
  const known = Object.keys(paths).filter((id) => levelOf(s, id) > 0 || s.picks.includes(id));
  const clear = (id) =>
    set((x) => {
      const levels = { ...x.levels };
      delete levels[id];
      const learned = Object.fromEntries(Object.entries(x.learned).filter(([k]) => k.split(":")[0] !== id));
      return refill({ ...x, levels, learned, wins: x.wins.filter((w) => w.id !== id), day: x.day && { ...x.day, did: x.day.did.filter((k) => k.split(":")[0] !== id) } }, today);
    });
  return (
    <Page title="What my feed knows">
      <Heading sub="Your feed uses only the paths you chose, the steps you finished, and the videos you liked, watched or marked as not for you. It does not measure how long you watch.">What my feed knows</Heading>
      <div className="flex max-w-3xl flex-col gap-4"><Choice label="Short videos in my feed" options={onOff} value={s.prefs.clips} onPick={(clips) => pref({ clips })} />
        {s.prefs.clips && <Choice label="Start them by themselves, without sound" options={onOff} value={Boolean(s.prefs.autoplay)} onPick={(autoplay) => pref({ autoplay })} />}
        <p className="small">When videos start by themselves, YouTube can see that you are watching, and they use more data. They do not start by themselves in ADHD mode, with calm movement or Do not disturb, or when your device saves data.</p>
      </div>
      <ul className="rows max-w-3xl">
        {known.map((id) => (
          <li key={id} className="flex flex-wrap items-center justify-between gap-3 py-3.5">
            <span>
              <strong className="block text-[1.0625rem]">{paths[id].name}</strong>
              <span className="small">{levelOf(s, id)} of {paths[id].lessons.length} steps done</span>
            </span>
            {levelOf(s, id) > 0 && <button type="button" className="chip" aria-label={`Start ${paths[id].name} again`} onClick={() => clear(id)}>Start again</button>}
          </li>
        ))}
      </ul>
      {s.liked.length + s.passed.length > 0 && (
        <div className="flex max-w-3xl flex-wrap items-center justify-between gap-3">
          <p>{s.liked.length} liked, {s.passed.length} not for you</p>
          <button type="button" className="chip" onClick={() => set((x) => ({ ...x, liked: [], passed: [] }))}>Forget these</button>
        </div>
      )}
      {s.saved.length > 0 && (
        <section className="max-w-3xl">
          <h2>Saved lessons</h2>
          <ul className="rows mt-2">
            {s.saved.map((k) => {
              const [id, n] = k.split(":");
              return <li key={k} className="py-2.5">{id === "film" ? film.title : `${paths[id].name}: ${paths[id].lessons[n].title}`}</li>;
            })}
          </ul>
        </section>
      )}
      <Link to="/areas" className="btn line sm:w-fit">Change my paths</Link>
    </Page>
  );
}
