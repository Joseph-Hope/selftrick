import { Link, Navigate, useNavigate } from "react-router";
import { Choice, Heading, Page, Routes, Split } from "../components/ui.jsx";
import { blocks, ifThen, journeys, stages, times } from "../content/journeys.js";
import { paths, skillIds } from "../content/paths.js";
import { accountsOn } from "../lib/account.jsx";
import { journeyOf, journeyWeek, levelOf, refill } from "../lib/engine.js";
import { useStore } from "../lib/store.jsx";

export const Welcome = () => (
  <main className="hot relative flex min-h-dvh flex-col overflow-hidden">
    <div aria-hidden="true" className="dots absolute inset-x-0 top-0 h-[70%] [mask-image:linear-gradient(200deg,#000,transparent_62%)]" />
    <Routes className="absolute top-14 left-8 w-[min(150vw,62rem)] opacity-85 lg:top-4 lg:left-[34%]" />
    <div className="relative mx-auto flex w-full max-w-[1200px] flex-1 flex-col px-6 pt-8 pb-8 sm:px-12">
      <p className="text-xl font-bold tracking-tight" style={{ fontStretch: "118%" }}>
        Selftrick
      </p>
      <div className="min-h-52 flex-1" />
      <div className="flex max-w-3xl flex-col gap-5">
        <h1 className="relative w-fit">
          <span className="sticker absolute -top-10 right-0 text-base">one step at a time</span>
          <span className="thin block text-[clamp(1.75rem,9.4vw,4rem)]">Get a little</span>
          <span className="huge block text-[clamp(5.4rem,31.5vw,14rem)]">better</span>
          <span className="huge block text-[clamp(3.8rem,22vw,9.8rem)]">every day</span>
        </h1>
        <p className="soft text-lg">Short lessons that move up when you do.</p>
        <Link to="/problem" className="btn sm:w-fit sm:px-12">
          Start
        </Link>
        {accountsOn && <Link to="/account" className="font-bold underline underline-offset-4 sm:w-fit">I have an account</Link>}
        <p className="small">For adults. Not medical, therapy or financial advice. What you do here stays in this browser{accountsOn && ", unless you sign in"}.</p>
      </div>
    </div>
  </main>
);

export function Problem() {
  const { s, set } = useStore();
  return (
    <Page title="What feels hardest right now?" bare className="pb-10">
      <Split>
        <div className="flex flex-col gap-6 lg:sticky lg:top-14">
          <Heading sub="Pick one. We will work on it together for nine weeks.">What feels hardest right now?</Heading>
          <div className="hidden flex-col gap-2.5 lg:flex">
            <Actions s={s} />
          </div>
        </div>
        <div className="rows">
          {Object.entries(journeys).map(([id, j]) => {
            const on = s.problem === id;
            return (
              <button key={id} type="button" aria-pressed={on} disabled={!j.path} onClick={() => set({ problem: id })} className="flex min-h-[70px] w-full items-center gap-3.5 py-2.5 text-left">
                <span className="min-w-0 flex-1">
                  <span className={`block text-[1.55rem] leading-tight font-bold tracking-tight ${j.path ? "" : "text-(--soft)"}`}>{j.name}</span>
                  <span className="small">{j.say}</span>
                </span>
                {j.path ? (
                  <span aria-hidden="true" className="size-7 shrink-0 rounded-full" style={{ border: on ? "9px solid var(--mark)" : "2px solid var(--edge)" }} />
                ) : (
                  <span className="small shrink-0">Being made</span>
                )}
              </button>
            );
          })}
        </div>
      </Split>
      <div className="flex flex-col gap-2.5 lg:hidden">
        <Actions s={s} />
      </div>
    </Page>
  );
}
const Actions = ({ s }) => (
  <>
    {s.problem && (
      <Link to="/journey" className="btn">
        Show me my journey
      </Link>
    )}
    <Link to="/areas" className="btn line">
      I want to learn a skill instead
    </Link>
  </>
);

export function Journey() {
  const { s, today } = useStore();
  const j = journeys[s.problem];
  if (!j?.path) return <Navigate to="/problem" replace />;
  const going = journeyOf(s);
  const week = going ? journeyWeek(s, today) : 0;
  const done = levelOf(s, j.path);
  const all = stages(j);
  const now = all.reduce((a, x, i) => (x.from <= week ? i : a), 0);
  const plan = going && ifThen(j, s.plan.block);
  return (
    <Page title={j.title} bare={!s.started} className={s.started ? "" : "pb-10"}>
      <Heading sub={j.gain}>{j.title}</Heading>
      <Split>
        <ol className="flex flex-col">
          {all.map((x, i) => (
            <li key={x.name} aria-current={i === now ? "step" : undefined} className="relative flex gap-4 pb-5">
              {i < all.length - 1 && <span aria-hidden="true" className="absolute top-4 bottom-[-16px] left-3.5 w-1" style={{ background: i < now ? "var(--mark)" : "var(--line)" }} />}
              <span aria-hidden="true" className="relative size-8 shrink-0 rounded-full bg-(--bg)" style={{ border: i === now ? "9px solid var(--mark)" : i < now ? "16px solid var(--mark)" : "4px solid var(--line)" }} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-[1.3rem]!">{x.name}</h2>
                  <span className="small whitespace-nowrap">{x.when}</span>
                </div>
                <p className="soft text-[0.9375rem]">{x.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="flex flex-col gap-5">
          {plan && (
            <section className="glass card">
              <h2>Week {week} of 9</h2>
              <p className="soft">
                {done < paths[j.path].lessons.length ? `${done} of ${paths[j.path].lessons.length} steps done in week one.` : "You finished week one. The lessons for week two are still being made."}
              </p>
              <p className="mt-3">
                <strong>If</strong> {plan.cue}, <strong>then</strong> {plan.then}
              </p>
            </section>
          )}
          {going && s.spend.length > 0 && <SpendWeek spend={s.spend} />}
          <section className="glass card">
            <h2>Why this works</h2>
            <p className="soft text-[0.9375rem]">{j.why}</p>
          </section>
          <Link to={going ? "/today" : "/plan"} className="btn">
            {going ? "Go to today" : "Make my plan"}
          </Link>
          {going && (
            <Link to="/plan" className="btn line">
              Change my plan
            </Link>
          )}
        </div>
      </Split>
    </Page>
  );
}

const dayName = (key) => new Date(`${key}T12:00:00`).toLocaleDateString("en", { weekday: "long", day: "numeric", month: "short" });
function SpendWeek({ spend }) {
  const totals = Object.entries(spend.reduce((a, x) => ({ ...a, [x.day]: (a[x.day] ?? 0) + x.amount }), {}))
    .sort()
    .slice(-7);
  return (
    <section>
      <h2>My spending notes</h2>
      <dl className="rows mt-2">
        {totals.map(([day, sum]) => (
          <div key={day} className="flex justify-between py-2">
            <dt>{dayName(day)}</dt>
            <dd className="font-bold tabular-nums">{sum.toLocaleString("en")}</dd>
          </div>
        ))}
        <div className="flex justify-between py-2">
          <dt className="font-bold">Together</dt>
          <dd className="font-bold tabular-nums">{totals.reduce((a, [, n]) => a + n, 0).toLocaleString("en")}</dd>
        </div>
      </dl>
    </section>
  );
}

export function Plan() {
  const { s, set, today } = useStore();
  const go = useNavigate();
  const j = journeys[s.problem];
  if (!j?.path) return <Navigate to="/problem" replace />;
  const draft = s.draft ?? { block: s.plan?.block ?? "moment", when: s.plan?.when ?? "Morning" };
  const edit = (x) => set({ draft: { ...draft, ...x } });
  const plan = ifThen(j, draft.block);
  const start = () => {
    set((x) => {
      const { draft: _, ...rest } = x;
      return refill({ ...rest, started: true, plan: { ...draft, since: x.plan?.since ?? today } }, today);
    });
    go("/today");
  };
  return (
    <Page title="Plan for the hard moment" bare className="pb-10">
      <Heading>Plan for the hard moment</Heading>
      <Split>
        <div className="flex flex-col gap-6">
          <Choice label="What usually gets in the way?" options={blocks.map((b) => [b.id, b.label])} value={draft.block} onPick={(block) => edit({ block })} />
          <Choice label="When will I do it?" options={times.map((t) => [t, t])} value={draft.when} onPick={(when) => edit({ when })} />
        </div>
        <div className="flex flex-col gap-5">
          <section aria-live="polite" className="flex flex-col gap-3 rounded-[22px] bg-(--btn) p-5 text-(--btnink)">
            <p className="text-[1.2rem] leading-snug font-semibold">
              <span className="big mb-1 block text-[2.5rem]">If</span>
              {plan.cue},
            </p>
            <p className="text-[1.2rem] leading-snug font-semibold">
              <span className="big mb-1 block text-[2.5rem]">Then</span>
              {plan.then}
            </p>
          </section>
          <p className="soft text-[0.9375rem]">People who plan for the obstacle reach more of their goals. The effect is real but modest, so check how it goes each week.</p>
          <button type="button" className="btn" onClick={start}>
            {s.plan ? "Save my plan" : "Start day one"}
          </button>
        </div>
      </Split>
    </Page>
  );
}

export function Areas() {
  const { s, set, today } = useStore();
  const go = useNavigate();
  const areas = [...new Set(skillIds.map((id) => paths[id].area))];
  const flip = (id) => set((x) => ({ ...x, picks: x.picks.includes(id) ? x.picks.filter((p) => p !== id) : [...x.picks, id] }));
  const save = () => {
    if (!s.started) return go("/level");
    set((x) => refill(x, today));
    go("/today");
  };
  return (
    <Page title="What do you want to get good at?" bare className="pb-10">
      <Heading sub="Pick as many as you like. Change them any time.">What do you want to get good at?</Heading>
      <div className="grid gap-x-16 gap-y-5 lg:grid-cols-2">
        {areas.map((area) => (
          <section key={area} className="flex flex-col gap-3 border-b border-(--line) pb-5">
            <h2 className="text-[1.9rem]! tracking-tight">{area}</h2>
            <Choice hideLabel label={area} options={skillIds.filter((id) => paths[id].area === area).map((id) => [id, paths[id].name])} value={s.picks} onPick={flip} />
          </section>
        ))}
      </div>
      <button type="button" className="btn sm:w-fit sm:px-14" disabled={!s.picks.length && !journeyOf(s)} style={{ opacity: s.picks.length || journeyOf(s) ? 1 : 0.55 }} onClick={save}>
        {s.picks.length || journeyOf(s) ? (s.started ? "Save" : "Next") : "Pick at least one"}
      </button>
    </Page>
  );
}

export function Level() {
  const { s, set, today } = useStore();
  const go = useNavigate();
  if (!s.picks.length) return <Navigate to="/areas" replace />;
  const start = () => {
    set((x) => refill({ ...x, started: true }, today));
    go("/today");
  };
  return (
    <Page title="Where are you now?" bare className="pb-10">
      <Heading sub="Your first lessons start from here.">Where are you now?</Heading>
      <div className="grid gap-5 lg:grid-cols-2">
        {s.picks.map((id) => (
          <section key={id} className="glass card flex flex-col gap-3">
            <h2 aria-hidden="true">{paths[id].name}</h2>
            <Choice
              hideLabel
              label={paths[id].name}
              options={[[0, "New to me"], [1, "I know a little"], ...(paths[id].lessons.length > 2 ? [[2, "I do this already"]] : [])]}
              value={levelOf(s, id)}
              onPick={(n) => set((x) => ({ ...x, levels: { ...x.levels, [id]: n } }))}
            />
          </section>
        ))}
      </div>
      <button type="button" className="btn sm:w-fit sm:px-14" onClick={start}>
        Start my feed
      </button>
    </Page>
  );
}
