import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { Choice, Heading, Icon, Page, Split } from "../components/ui.jsx";
import { accountsOn } from "../lib/account.jsx";
import { endFocus, refill } from "../lib/engine.js";
import { isRoom, roomLink, useFriend } from "../lib/friend.js";
import { play } from "../lib/sound.js";
import { useStore } from "../lib/store.jsx";

const parts = [
  ["Do it with me", "Work beside a quiet companion, or a friend"],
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
  const [who, setWho] = useState("companion");
  const [name, setName] = useState("");
  if (s.focus) return <Navigate to="/focus" replace />;
  const start = (e) => {
    e.preventDefault();
    if (!task.trim()) return setWrong(true);
    set({ focus: { task: task.trim(), tiny: task === given?.task ? given?.tiny : undefined, min, end: Date.now() + min * 60000, ...(who === "friend" && { room: crypto.randomUUID(), me: crypto.randomUUID(), name: name.trim() }) } });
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
        <fieldset className="flex min-w-0 flex-col gap-2">
          <legend className="pb-2 font-bold">Who with?</legend>
          {[["companion", "Quiet companion", "Always here. No camera, no talking."], ...(accountsOn ? [["friend", "A friend, by private link", "You see each other’s name and task. No camera, no talking."]] : [])].map(([id, title, text]) => (
            <button key={id} type="button" aria-pressed={who === id} onClick={() => setWho(id)} className={`rounded-2xl border-[1.5px] px-4 py-3.5 text-left ${who === id ? "border-transparent bg-(--btn) text-(--btnink)" : "border-(--edge)"}`}>
              <span className="block text-[1.0625rem] font-bold">{title}</span>
              <span className="block text-sm">{text}</span>
            </button>
          ))}
        </fieldset>
        {who === "friend" && <Name value={name} onChange={setName} />}
        <Choice label="How long?" options={[5, 10, 25].map((n) => [n, `${n} minutes`])} value={min} onPick={setMin} />
        <button className="btn sm:w-fit sm:px-12">Start together</button>
      </form>
    </Page>
  );
}

const Name = ({ value, onChange }) => (
  <label className="flex flex-col gap-2 font-bold">
    Your first name, if you want to share it
    <input className="field font-normal" autoComplete="given-name" maxLength={30} value={value} onChange={(e) => onChange(e.target.value)} />
  </label>
);

/** Where a friend lands from the link. They do not need an account, or to have used Selftrick before. */
export function Join() {
  const { s, set } = useStore();
  const go = useNavigate();
  const room = useLocation().hash.slice(1);
  const [task, setTask] = useState("");
  const [name, setName] = useState("");
  const [wrong, setWrong] = useState(false);
  if (!accountsOn || !isRoom(room)) return <Navigate to="/" replace />;
  if (s.focus?.room === room) return <Navigate to="/focus" replace />;
  const start = (e) => {
    e.preventDefault();
    if (!task.trim()) return setWrong(true);
    // The clock follows the friend who sent the link as soon as their time arrives.
    set({ focus: { task: task.trim(), name: name.trim(), room, me: crypto.randomUUID(), guest: true, min: 10, end: Date.now() + 600000 } });
    go("/focus", { replace: true });
  };
  return (
    <Page title="Work beside a friend" bare className="pb-10">
      <Heading sub="A friend wants company while they do something. You each do your own thing, at the same time.">Work beside a friend</Heading>
      <form onSubmit={start} noValidate className="flex max-w-2xl flex-col gap-6">
        <label className="flex flex-col gap-2 font-bold">
          What will you do?
          <input className="field font-normal" maxLength={120} value={task} onChange={(e) => setTask(e.target.value)} placeholder="Answer one email" aria-invalid={wrong} aria-describedby={wrong ? "join-wrong" : undefined} />
          {wrong && !task.trim() && <span id="join-wrong" role="alert">Write one small thing first.</span>}
        </label>
        <Name value={name} onChange={setName} />
        <p className="soft">Your friend sees your name and task. Nothing is recorded, and there is no camera. Only join if you know who sent the link.</p>
        <button className="btn sm:w-fit sm:px-12">Join</button>
      </form>
    </Page>
  );
}

const Invite = ({ room }) => {
  const [note, setNote] = useState("");
  const link = roomLink(room);
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: "Work beside me", url: link });
      else {
        await navigator.clipboard.writeText(link);
        setNote("Link copied. Send it to one friend.");
      }
    } catch (e) {
      if (e.name !== "AbortError") setNote("Copy the link above and send it to your friend.");
    }
  };
  return (
    <section className="paper flex flex-col gap-3 rounded-[18px] px-5 py-4">
      <h2>Send your friend this link</h2>
      <p className="text-sm break-all select-all">{link}</p>
      <button type="button" className="btn" onClick={share}>Share the link</button>
      <p role="status" className="text-sm">{note}</p>
    </section>
  );
};

const friendSays = (f) =>
  ({
    offline: "We can’t reach your friend right now. Your own time still counts.",
    waiting: "Waiting for your friend. You can start without them.",
    here: `${f.name} is here${f.task ? `, doing: ${f.task}` : "."}`,
    done: `${f.name} did it.`,
    left: `${f.name} has gone. You can carry on.`,
  })[f.is];

const tinies = ["Put what you need in front of you.", "Do the first two minutes, then decide if you want to go on.", "Do the smallest part you can see."];

export function Focus() {
  const { s, set, today } = useStore();
  const go = useNavigate();
  const head = useRef(null);
  const leaving = useRef(false);
  const f = s.focus;
  const { friend, close } = useFriend(f, (left) => set((x) => ({ ...x, focus: { ...x.focus, synced: true, min: Math.max(1, Math.ceil(left / 60)), end: Date.now() + left * 1000 } })));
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

  if (!f) return leaving.current ? null : <Navigate to={s.started ? "/today" : "/"} replace />;
  const gentle = s.prefs.tone === "gentle";
  const half = left <= f.min * 30;
  const say = over
    ? "You stayed with it. Stop here, or carry on."
    : half
      ? gentle ? `Half the time is behind us.${friend ? "" : " Still here."}` : "Halfway. Keep going."
      : gentle ? `${friend ? "" : "I’m here. "}You don’t have to do it well, only stay with it.` : "Stay with this one thing.";
  const park = (e) => {
    e.preventDefault();
    if (!thought.trim()) return;
    set((x) => ({ ...x, thoughts: [...x.thoughts, { id: crypto.randomUUID(), text: thought.trim() }] }));
    setThought("");
    setParked(s.started ? "Parked. It waits in ADHD mode." : "Parked on this device.");
  };
  const leave = (finished) => {
    leaving.current = true;
    close(finished ? "done" : "left");
    go(!s.started ? "/" : finished ? "/won" : "/today");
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
            <span aria-hidden="true" className={`size-13 rounded-full ${friend && friend.is !== "here" ? "border-[3px] border-(--hot)" : `bg-(--hot) ${over ? "" : "pulse"}`}`} />
            <span className="max-w-[85%] truncate text-[0.9375rem]">{friend ? friend.name : "Companion"}</span>
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-4 lg:justify-center">
          {friend && <p role="status" className="font-semibold break-words">{friendSays(friend)}</p>}
          {friend?.is === "waiting" && !f.guest && <Invite room={f.room} />}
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
