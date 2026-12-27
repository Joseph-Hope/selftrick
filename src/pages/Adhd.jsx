import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { Choice, Heading, Icon, Page, Split } from "../components/ui.jsx";
import { endFocus, refill } from "../lib/engine.js";
import { play } from "../lib/sound.js";
import { useStore } from "../lib/store.jsx";

const parts = [
  ["Do it with me", "Work beside a quiet companion"],
  ["I’m stuck", "One tiny step when you can’t begin"],
  ["Park a thought", "Save the idea and stay with the task"],
  ["Three lessons, one at a time", "Less on the screen to choose from"],
  ["Always a clean return", "No missed days, no lost streak message"],
];

export function Adhd() {
  const { s, set, today } = useStore();
  const turn = (adhd) => set((x) => refill({ ...x, prefs: { ...x.prefs, adhd, perDay: adhd ? 3 : 6 } }, today));
  return (
    <Page title="ADHD mode">
      <Heading sub="Easier to start, easier to come back. Anyone can use it, with no diagnosis.">ADHD mode</Heading>
      <Split>
        <div className="flex flex-col gap-5">
          <Choice hideLabel label="ADHD mode" options={[[true, "On"], [false, "Off"]]} value={s.prefs.adhd} onPick={turn} />
          <ul className="rows">
            {parts.map(([t, x]) => (
              <li key={t} className="py-3">
                <span className="block text-[1.0625rem] font-bold">{t}</span>
                <span className="small">{x}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-5">
          <Link to="/with" className="btn">Do something with me now</Link>
          <section>
            <h2>Parked thoughts</h2>
            {s.thoughts.length ? (
              <ul className="rows mt-2">
                {s.thoughts.map((t) => (
                  <li key={t.id} className="flex items-center gap-3 py-1.5">
                    <span className="min-w-0 flex-1">{t.text}</span>
                    <button type="button" aria-label={`Remove: ${t.text}`} className="round size-11" onClick={() => set((x) => ({ ...x, thoughts: x.thoughts.filter((y) => y.id !== t.id) }))}>
                      <Icon name="close" size={16} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="soft">Ideas you park while working wait for you here.</p>
            )}
          </section>
          <p className="small">This choice stays in this browser. Selftrick does not diagnose or treat ADHD.</p>
        </div>
      </Split>
    </Page>
  );
}

export function With() {
  const { s, set } = useStore();
  const go = useNavigate();
  const given = useLocation().state;
  const [task, setTask] = useState(given?.task ?? "");
  const [min, setMin] = useState(10);
  const [wrong, setWrong] = useState(false);
  if (s.focus) return <Navigate to="/focus" replace />;
  const start = (e) => {
    e.preventDefault();
    if (!task.trim()) return setWrong(true);
    set({ focus: { task: task.trim(), tiny: task === given?.task ? given?.tiny : undefined, min, end: Date.now() + min * 60000 } });
    go("/focus");
  };
  return (
    <Page title="Do it with me">
      <Heading>Do it with me</Heading>
      <form onSubmit={start} noValidate className="flex max-w-2xl flex-col gap-6">
        <label className="flex flex-col gap-2 font-bold">
          What are we doing?
          <input className="field font-normal" maxLength={120} value={task} onChange={(e) => setTask(e.target.value)} placeholder="Answer one email" aria-invalid={wrong} aria-describedby={wrong ? "task-wrong" : undefined} />
          {wrong && !task.trim() && <span id="task-wrong" role="alert">Write the task first. One small thing is enough.</span>}
        </label>
        <section className="flex flex-col gap-2">
          <h2 className="text-base!">Who with?</h2>
          <div className="rounded-2xl bg-(--btn) px-4 py-3.5 text-(--btnink)">
            <p className="text-[1.0625rem] font-bold">Quiet companion</p>
            <p className="text-sm">Always here. No camera, no talking.</p>
          </div>
          <div className="rounded-2xl border-[1.5px] border-dashed border-(--edge) px-4 py-3.5">
            <p className="text-[1.0625rem] font-bold">A friend, by private link</p>
            <p className="small">This comes with accounts, in the next step.</p>
          </div>
        </section>
        <Choice label="How long?" options={[5, 10, 25].map((n) => [n, `${n} minutes`])} value={min} onPick={setMin} />
        <button className="btn sm:w-fit sm:px-12">Start together</button>
      </form>
    </Page>
  );
}

const tinies = ["Put what you need in front of you.", "Do the first two minutes, then decide if you want to go on.", "Do the smallest part you can see."];

export function Focus() {
  const { s, set, today } = useStore();
  const go = useNavigate();
  const head = useRef(null);
  const f = s.focus;
  const [now, setNow] = useState(Date.now());
  const [stuck, setStuck] = useState(-1);
  const [thought, setThought] = useState("");
  const [parked, setParked] = useState("");
  const left = f ? Math.max(0, Math.ceil((f.end - now) / 1000)) : 0;
  const over = left === 0;
  const steps = f?.tiny ? [f.tiny, ...tinies] : tinies;

  useEffect(() => {
    document.title = "We are on it | Selftrick";
    head.current?.focus();
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);
  // Ring once, and only if the time ran out while the page was open.
  const wasOver = useRef(over);
  useEffect(() => {
    if (over && !wasOver.current && s.prefs.sound) ["C", "E", "G"].forEach((n, i) => setTimeout(() => play(n, 0.18), i * 260));
    wasOver.current = over;
  }, [over, s.prefs.sound]);

  if (!f) return <Navigate to="/today" replace />;
  const gentle = s.prefs.tone === "gentle";
  const half = left <= f.min * 30;
  const say = over
    ? "You stayed with it. Stop here, or carry on."
    : half
      ? gentle ? "Half the time is behind us. Still here." : "Halfway. Keep going."
      : gentle ? "I’m here. You don’t have to do it well, only stay with it." : "Stay with this one thing.";
  const park = (e) => {
    e.preventDefault();
    if (!thought.trim()) return;
    set((x) => ({ ...x, thoughts: [...x.thoughts, { id: crypto.randomUUID(), text: thought.trim() }] }));
    setThought("");
    setParked("Parked. It waits in ADHD mode.");
  };
  const leave = (finished) => {
    go(finished ? "/won" : "/today");
    set((x) => endFocus(x, finished, today));
  };
  return (
    <main className="dim relative flex min-h-dvh overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0" style={{ background: s.prefs.calm ? "none" : "radial-gradient(circle at 30% 30%, color-mix(in srgb, var(--brand) 80%, transparent), transparent 42%), radial-gradient(circle at 72% 46%, color-mix(in srgb, var(--hot) 45%, transparent), transparent 38%)" }} />
      <div className="relative mx-auto flex w-full max-w-[1100px] flex-1 flex-col gap-6 px-6 py-8 sm:px-10 lg:grid lg:grid-cols-2 lg:content-center lg:items-center lg:gap-16">
        <h1 ref={head} tabIndex={-1} className="lg:col-span-2">
          <span className="thin block text-xl lg:text-3xl">{over ? "Time is up" : "We are on it"}</span>
          <span className="big mt-1.5 block text-[2.4rem] lg:text-[4rem]">{f.task}</span>
        </h1>
        <div className="relative mx-auto h-[262px] w-full max-w-[342px] shrink-0 lg:h-[330px] lg:max-w-[430px]">
          <svg viewBox="0 0 342 262" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full">
            <path d="M84 84C150 84 190 178 258 178" fill="none" stroke="var(--hot)" strokeWidth="6" />
          </svg>
          <div className="glass absolute top-0 left-0 flex aspect-square w-[49%] flex-col items-center justify-center rounded-full">
            <span role="timer" aria-label={`${Math.ceil(left / 60)} minutes left`} className="text-[2.75rem] leading-none font-bold tracking-tight tabular-nums">
              {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
            </span>
            <span className="mt-1 text-[0.9375rem]">You</span>
          </div>
          <div className="glass absolute right-0 bottom-0 flex aspect-square w-[49%] flex-col items-center justify-center gap-2 rounded-full">
            <span aria-hidden="true" className={`size-13 rounded-full bg-(--hot) ${over ? "" : "pulse"}`} />
            <span className="text-[0.9375rem]">Companion</span>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-4 lg:justify-center">
          <div aria-live="polite" className="min-h-24">
            {stuck >= 0 && !over ? (
              <section className="rounded-[18px] bg-white px-5 py-4 text-[#241009]">
                <h2>Only do this</h2>
                <p className="text-[1.0625rem]">{steps[stuck % steps.length]}</p>
              </section>
            ) : (
              <p className="soft text-[1.0625rem]">{say}</p>
            )}
          </div>
          <div className="flex-1 lg:hidden" />
          <form onSubmit={park} className="flex gap-2">
            <input aria-label="Park a thought" placeholder="Park a thought" maxLength={140} value={thought} onChange={(e) => { setThought(e.target.value); setParked(""); }} className="field min-w-0 flex-1 rounded-full!" />
            <button className="btn line">Park</button>
          </form>
          <p role="status" className="small min-h-5">{parked}</p>
          <div className="flex gap-2.5">
            <button type="button" className="btn flex-[1.3] px-3!" onClick={() => leave(true)}>I did it</button>
            {over ? (
              <button type="button" className="btn line flex-1 px-3!" onClick={() => set((x) => ({ ...x, focus: { ...x.focus, min: 5, end: Date.now() + 300000 } }))}>5 more minutes</button>
            ) : (
              <button type="button" className="btn line flex-1 px-3!" onClick={() => setStuck(stuck + 1)}>{stuck < 0 ? "I’m stuck" : "Another step"}</button>
            )}
          </div>
          <button type="button" className="link self-center" onClick={() => leave(false)}>Stop for now</button>
        </div>
      </div>
    </main>
  );
}
