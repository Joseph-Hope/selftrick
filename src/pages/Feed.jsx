import { Fragment, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import Check from "../components/Check.jsx";
import { Breathe, Motion, Piano, Rail, useInView } from "../components/Lesson.jsx";
import { NoteBox } from "../components/Note.jsx";
import Cover from "../components/Cover.jsx";
import Spend from "../components/Spend.jsx";
import Watch from "../components/Watch.jsx";
import { Curve, Flame, Icon, Routes } from "../components/ui.jsx";
import { byGoal, greatOf, greats, topics } from "../content/greats.js";
import { iconic } from "../content/iconic.js";
import { film, paths } from "../content/paths.js";
import { finish, itemKey, later, levelOf, reason, streak, stretch, visible } from "../lib/engine.js";
import { isKept } from "../lib/promise.js";
import { dayNumber, moreClips, planClips, topicsFor } from "../lib/clips.js";
import { length, useApproved, useVideos } from "../lib/videos.js";
import { dueCount } from "../lib/cards.js";
import { useStore } from "../lib/store.jsx";
import { useStill } from "../lib/useStill.js";

const looks = {
  piano: ["#c8240d", "rgb(255 122 31 / .9)", "#1a0e33", "rgb(124 58 237 / .75)"],
  invest: ["#120907", "rgb(200 36 13 / .85)", "#08060d", "rgb(124 58 237 / .6)"],
  rich: ["#8f1408", "rgb(255 122 31 / .6)", "#1a0e33", "rgb(168 85 247 / .6)"],
  money: ["#a81b0a", "rgb(255 122 31 / .3)", "#2a1259", "rgb(168 85 247 / .6)"],
  stress: ["#120907", "rgb(255 122 31 / .5)", "#120a24", "rgb(168 85 247 / .6)"],
  start: ["#a81b0a", "rgb(255 122 31 / .7)", "#24123f", "rgb(168 85 247 / .55)"],
  business: ["#8f1408", "rgb(255 122 31 / .5)", "#3a1a78", "rgb(168 85 247 / .45)"],
  health: ["#120907", "rgb(255 122 31 / .45)", "#120a24", "rgb(168 85 247 / .5)"],
  people: ["#a81b0a", "rgb(255 122 31 / .55)", "#24123f", "rgb(124 58 237 / .7)"],
  film: ["#120907", "transparent", "#08060d", "transparent"],
};

export default function Feed() {
  const { s, set, today, quiet } = useStore();
  const go = useNavigate();
  const box = useRef(null);
  const [say, setSay] = useState("");
  const [open, setOpen] = useState(null); // which small window is open: "spend" or "log"
  const videos = useVideos();
  const all = useApproved();
  const waits = !isKept(s, today); // discipline mode: the lessons come before the videos
  const show = s.prefs.clips && !quiet && !waits && all;
  const plan = s.clips?.date === today && s.clips.by ? s.clips : { by: {}, more: [] };
  const clipsOf = (ids = []) => (show ? ids.map((id) => all.find((v) => v.id === id)).filter((v) => v && !s.passed.includes(v.id)) : []);
  const [watch, setWatch] = useState(null);
  const [note, setNote] = useState(null); // the lesson whose note is open
  const did = s.day.did.length;
  const total = did + s.day.queue.length;
  const row = streak(s.active, today);
  useEffect(() => {
    document.title = "Today | Selftrick";
    box.current.focus({ preventScroll: true });
  }, []);

  // Each lesson gets its videos once, so they stay the same all day.
  useEffect(() => {
    if (!all?.length || !s.prefs.clips) return;
    set((x) => {
      const clips = planClips(x, all, videos, today);
      return clips === x.clips ? x : { ...x, clips };
    });
  }, [all, videos, s.prefs.clips, s.day, set, today]);
  const items = visible(s);
  // The lessons finished today keep their videos, at the start. Then every lesson is followed by its own.
  const now = items.map((i) => `${i.id}:${i.lesson}`);
  const before = s.day.did.map((k) => k.split(":").slice(0, 2).join(":")).filter((k, i, a) => !now.includes(k) && a.indexOf(k) === i);
  const clip = (v, about) => <Clip key={v.id} video={v} about={about} open={Boolean(watch)} onWatch={() => setWatch(v)} />;

  const more = () => {
    const next = moreClips(s, all, today);
    const first = next.more[plan.more.length];
    if (!first) return setSay("You have seen every video that fits. New ones arrive each day.");
    set((x) => ({ ...x, clips: next }));
    // The new videos take the place of this page, so go to the first of them.
    requestAnimationFrame(() => requestAnimationFrame(() => box.current?.querySelector(`[data-video="${first}"]`)?.scrollIntoView()));
  };
  const done = (item) => {
    set((x) => finish(x, item, today));
    go("/won");
  };
  const notYet = (item) => {
    set((x) => later(x, item, today));
    setSay(item.slow ? "Fine. It waits for tomorrow." : "Fine. It comes back later today, slower.");
  };
  useEffect(() => {
    if (!say) return;
    const t = setTimeout(() => setSay(""), 5000);
    return () => clearTimeout(t);
  }, [say]);

  return (
    <main aria-label="Your lessons for today" className="hot relative h-dvh overflow-hidden">
      <h1 className="sr-only">Today</h1>
      <div className="absolute inset-x-4 top-4 z-2 flex items-center gap-3 lg:right-10 lg:left-68">
        {quiet && (
          <Link to="/you" aria-label="Do not disturb is on. Change it" className="glass inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 font-bold">
            <Icon name="quiet" size={18} />
            Quiet
          </Link>
        )}
        {s.prefs.streak && !quiet && row > 0 && (
          <Link to="/progress" aria-label={`${row} day streak`} className="glass inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 font-bold">
            <Flame />
            {row}
          </Link>
        )}
        <div role="img" aria-label={`${did} of ${total} done today`} className="flex flex-1 gap-1 rounded-full bg-black/45 px-2.5 py-2">
          {Array.from({ length: Math.max(1, total) }, (_, i) => (
            <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i < did ? "var(--hot)" : "rgb(255 255 255 / .45)" }} />
          ))}
        </div>
        <Link to="/paths" className="glass inline-flex min-h-11 items-center gap-1.5 rounded-full px-3.5 font-bold">
          <Icon name="paths" size={20} />
          Path
        </Link>
      </div>
      <div ref={box} tabIndex={-1} className="feed h-full overflow-y-auto outline-none">
        {before.flatMap((k) => clipsOf(plan.by[k]).filter((v) => !s.seen.includes(v.id)).map((v) => clip(v, k)))}
        {items.map((item) => (
          <Fragment key={itemKey(item) + (item.slow ? "s" : "")}>
            <Item item={item} onDone={() => done(item)} onLater={() => notYet(item)} onOpen={setOpen} video={videos.get(`${item.id}:${item.lesson}`)} onWatch={setWatch} onNote={setNote} />
            {clipsOf(plan.by[`${item.id}:${item.lesson}`]).map((v) => clip(v, `${item.id}:${item.lesson}`))}
          </Fragment>
        ))}
        {clipsOf(plan.more).map((v) => clip(v))}
        <End empty={!items.length} did={did} onMore={show && s.clips?.by && !s.prefs.adhd ? more : null} waits={waits} onBack={() => box.current.scrollTo(0, 0)} />
      </div>
      <p role="status" className={say ? "absolute inset-x-6 top-20 z-3 mx-auto w-fit rounded-2xl bg-white px-5 py-3 text-center font-semibold text-[#241009]" : "sr-only"}>
        {say}
      </p>
      {open === "spend" && <Spend onClose={() => setOpen(null)} />}
      {note && <NoteBox {...note} onClose={() => setNote(null)} />}
      {watch && !s.hidden.includes(watch.id) && <Watch note={askOf(watch)} video={watch} onClose={() => setWatch(null)} onDone={(() => set((x) => (x.seen.includes(watch.id) ? x : { ...x, seen: [...x.seen, watch.id] })))} />}
      {open === "log" && <Check about={s.problem} onClose={() => setOpen(null)} />}
    </main>
  );
}

function Item({ item, onDone, onLater, onOpen, video, onWatch, onNote }) {
  const { s, set, calm } = useStore();
  const go = useNavigate();
  const ref = useRef(null);
  const live = useInView(ref);
  const [why, setWhy] = useState(false);
  const night = document.documentElement.dataset.theme === "night" ? 2 : 0;
  const [bg, lamp] = looks[item.id].slice(night, night + 2);
  const isFilm = item.kind === "film";
  const path = paths[item.id];
  const lesson = isFilm ? film : path.lessons[item.lesson];
  const part = !isFilm && stretch(item.id, item.lesson);
  const at = part.week ? part.n : isFilm ? 0 : levelOf(s, item.id);
  const key = `${item.id}:${item.lesson}`;
  const saved = s.saved.includes(key);
  const save = () => set((x) => ({ ...x, saved: saved ? x.saved.filter((k) => k !== key) : [...x.saved, key] }));
  const where = isFilm
    ? "Full film, watch any part"
    : item.kind === "check"
      ? "Quick check"
      : `${part.week ? `Week ${part.week}, ` : ""}${item.slow ? "slower, " : ""}step ${part.n + 1} of ${part.of}`.replace(/^./, (c) => c.toUpperCase());
  const rail = (
    <>
      <Rail icon="save" label={saved ? "Saved" : "Save"} aria-pressed={saved} aria-label="Save this lesson" onClick={save} />
      <Rail icon="why" label="Why?" aria-expanded={why} aria-label="Why am I seeing this?" onClick={() => setWhy(!why)} />
    </>
  );
  return (
    <section ref={ref} aria-label={lesson.title} className="relative flex flex-col overflow-hidden px-6 pb-28 lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14 lg:pr-10 lg:pl-68 lg:pt-24 lg:pb-12" style={{ background: bg, "--bg": bg }}>
      <div aria-hidden="true" className="absolute inset-0" style={{ background: calm ? "none" : `radial-gradient(circle at 20% 22%, ${lamp}, transparent 58%)` }} />
      <div aria-hidden="true" className="dots absolute inset-0 [mask-image:linear-gradient(200deg,#000,transparent_55%)]" />
      <div className="relative mt-20 mb-5 min-h-60 flex-1 max-[700px]:[@media(max-height:760px)]:min-h-56 lg:m-0 lg:min-h-0" style={lesson.notes ? { marginTop: 0 } : undefined}>
        {isFilm ? (
          <div className="absolute inset-0 -mx-6 grid place-items-center bg-black lg:mx-0 lg:rounded-3xl">
            <a href={film.url} target="_blank" rel="noreferrer" className="flex flex-col items-center gap-3 text-center">
              <span className="round size-16 bg-white text-[#120907]">
                <Icon name="today" fill size={26} />
              </span>
              <span className="font-bold">Watch at {film.owner}</span>
              <span className="text-sm text-[#e8dcd6]">Opens their site in a new tab</span>
            </a>
          </div>
        ) : lesson.notes ? (
          <Piano lesson={lesson} slow={item.slow} rail={rail} />
        ) : lesson.breath ? (
          <Breathe rail={rail} />
        ) : (
          <Motion lesson={lesson} slow={item.slow} live={live} rail={rail} />
        )}
      </div>
      <div className="relative flex flex-col gap-3 lg:justify-center lg:gap-5">
        {why && <p role="status" className="glass rounded-2xl px-4 py-3.5 text-[0.9375rem]">{reason(s, item)}</p>}
        <div className="flex items-center justify-between gap-3">
          <p className="flex flex-wrap gap-x-2.5 text-[0.9375rem]">
            <strong>{isFilm ? "Documentary" : path.name}</strong>
            <span className="soft">{where}</span>
          </p>
          <span className="flex shrink-0 gap-2">
          {!isFilm && (
            <button type="button" className="glass -my-1 inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-bold" aria-label={s.notes[key]?.text ? "Open my note" : "Write a note"} onClick={() => onNote({ id: key, title: lesson.title })}>
              {s.notes[key]?.text ? "My note" : "Note"}
            </button>
          )}
          {video && (
            <button type="button" className="glass -my-1 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-bold" aria-label={`Watch a video, ${length(video.seconds)}: ${video.title}`} onClick={() => onWatch(video)}>
              <Icon name="today" size={16} fill />
              Watch
            </button>
          )}
          </span>
        </div>
        <h2 className="big text-[2.3rem]! leading-[0.96]! lg:text-[3.4rem]!">{lesson.title}</h2>
        <p className="leading-normal lg:text-lg">{lesson.tip}</p>
        {isFilm && (
          <div className="glass card">
            <h3 className="font-bold">Then do one thing</h3>
            <p className="soft">{film.act}</p>
          </div>
        )}
        {!isFilm && !s.prefs.adhd && <div className="max-lg:[@media(max-height:760px)]:hidden"><Curve steps={part.of} at={at} label={`${at} of ${part.of} steps done in ${path.name}${part.week ? `, week ${part.week}` : ""}`} /></div>}
        {lesson.tool === "spend" && (
          <button type="button" className="btn line" onClick={() => onOpen("spend")}>
            Open my spending notes
          </button>
        )}
        {lesson.tool === "log" && item.id === s.problem && (
          <button type="button" className="btn line" onClick={() => onOpen("log")}>
            Write today’s check
          </button>
        )}
        {(s.prefs.adhd || lesson.tool === "with") && !isFilm && (
          <button type="button" className="btn line" onClick={() => go("/with", { state: { task: lesson.did || lesson.notes ? lesson.title : lesson.tip.split(/(?<=[.?!]) /)[0].replace(/\.$/, ""), tiny: lesson.tiny } })}>
            Do it with me
          </button>
        )}
        <div className="flex gap-2.5">
          <button type="button" className="btn flex-[1.35] px-3!" onClick={onDone}>
            {isFilm ? "I watched and did it" : lesson.did ? "I did it" : "I can do it"}
          </button>
          {isFilm ? (
            <button type="button" className="btn line flex-1 px-3!" aria-pressed={saved} onClick={save}>
              {saved ? "Saved" : "Save it"}
            </button>
          ) : (
            <button type="button" className="btn line flex-1 px-3!" onClick={onLater}>
              Not yet
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

const askOf = (v) => {
  const g = greats[greatOf(v)];
  return g?.ask ?? topics[g?.topic]?.ask ?? true;
};

/**
 * One video, as wide as the phone. Nothing loads from YouTube before the person has pressed play once.
 * After that, videos here start by themselves without sound while they are on screen, unless that is switched off.
 * YouTube does not allow anything on top of its player, so every button sits below it.
 */
function Clip({ video, about, onWatch, open }) {
  const { s, set, pref } = useStore();
  const ref = useRef(null);
  const live = useInView(ref);
  const still = useStill();
  const [pressed, setPressed] = useState(false); // the person asked for sound, so it plays from the beginning
  const id = greatOf(video);
  const g = greats[id];
  const seen = s.seen.includes(video.id);
  const liked = s.liked.includes(video.id);
  const byItself = s.prefs.autoplay && !seen && !still && !s.prefs.adhd && !navigator.connection?.saveData;
  const playing = live && !open && (pressed || byItself);
  // Swiping away stops the video. Coming back starts it without sound, or not at all.
  useEffect(() => {
    if (!live) setPressed(false);
  }, [live]);
  const press = () => {
    setPressed(true);
    if (s.prefs.autoplay === null) pref({ autoplay: true });
  };
  const flip = (key, on) => set((x) => ({ ...x, [key]: on ? [...x[key].filter((y) => y !== video.id), video.id] : x[key].filter((y) => y !== video.id) }));
  const [path, lesson] = (about ?? "").split(":");
  const why = !g || (path && (byGoal[path] ?? []).includes(g.topic)) ? path && `Goes with “${paths[path].lessons[lesson].title}”` : topicsFor(s).includes(g.topic) ? "Goes with what you are working on" : "Something different. Like it to see more";
  const warn = g && topics[g.topic].warn;
  return (
    <section ref={ref} data-video={video.id} aria-label={`Video: ${video.title}`} className="dim relative flex flex-col overflow-hidden pb-26 lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14 lg:px-6 lg:pr-10 lg:pl-68 lg:pt-24 lg:pb-12">
      <div className="relative mt-19 mb-3 grid min-h-52 flex-1 lg:m-0">
        {playing ? (
          <iframe
            key={pressed ? "sound" : "quiet"}
            className="size-full min-h-52 bg-black lg:rounded-xl"
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&playsinline=1&rel=0${pressed ? "" : "&mute=1"}`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button type="button" aria-label={`${seen ? "Watch again" : "Watch"}: ${video.title}`} onClick={press} className="relative flex flex-col items-center justify-center gap-4 overflow-hidden bg-black p-6 text-center lg:rounded-xl">
            <Cover id={video.id} className={`absolute inset-x-0 w-full ${video.tall ? "inset-y-0 h-full" : "top-1/2 aspect-video -translate-y-1/2"}`} />
            <span className="round relative size-20 bg-white text-[#120907] shadow-lg"><Icon name="today" fill size={32} /></span>
            <span className="absolute bottom-4 rounded-full bg-[#120907] px-4 py-2 font-bold text-white">{seen ? "Watched. Play it again" : `Play, ${length(video.seconds)}`}</span>
          </button>
        )}
      </div>
      <div className="relative flex flex-col gap-2.5 px-5 lg:justify-center lg:gap-5 lg:px-0">
        <p className="flex min-w-0 flex-wrap gap-x-2.5 text-[0.9375rem]">
          {g ? <Link to={g.to ?? `/learn/${id}`} className="font-bold underline underline-offset-4">{g.name}</Link> : <strong>{video.channel}</strong>}
          <span className="soft">{g ? g.topic : paths[path].name}</span>
        </p>
        <h2 className="line-clamp-2 text-[1.2rem]! leading-tight! font-bold break-words lg:line-clamp-4 lg:text-[2.4rem]!">{video.title}</h2>
        {s.prefs.autoplay === null ? (
          <p className="small">
            After you press play once, videos here start by themselves without sound. You can switch that off in You. Playing means you accept <a className="underline" href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">YouTube’s terms</a>, and <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google’s privacy policy</a> applies.
          </p>
        ) : (
          <p className="small">{why}.{warn && ` ${warn.split(". ")[0]}.`}</p>
        )}
        <div className="-mx-2 flex justify-between lg:mx-0 lg:justify-start lg:gap-4">
          <Rail icon="hear" label={playing && pressed ? "Sound on" : "Sound"} aria-label="Play from the start with sound" onClick={press} disabled={playing && pressed} />
          <Rail icon="like" label={liked ? "Liked" : "Like"} aria-pressed={liked} aria-label="Like: show me more of this" onClick={() => flip("liked", !liked)} />
          <Rail icon="close" label="Not for me" aria-label="Not for me: show me less of this" onClick={() => flip("passed", true)} />
          <Rail icon="note" label="Note" aria-label="Write a note, or report this video" aria-haspopup="dialog" onClick={onWatch} />
          <Rail icon="check" label="Watched" aria-pressed={seen} aria-label="I watched it" onClick={() => { setPressed(false); flip("seen", !seen); }} />
        </div>
      </div>
    </section>
  );
}

function End({ empty, did, onMore, waits, onBack }) {
  const { s, today, quiet } = useStore();
  const cards = dueCount(s, today);
  const gentle = s.prefs.tone === "gentle";
  const line = iconic[dayNumber(today) % iconic.length];
  return (
    <section aria-label="End of today" className="relative flex flex-col justify-center gap-5 px-6 pt-20 pb-28 lg:pr-16 lg:pl-72">
      <Routes className={quiet ? "w-72 lg:w-[30rem]" : "w-[30rem] max-lg:hidden"} />
      {!quiet && (
        <figure className="max-w-xl border-l-4 border-(--hot) pl-4">
          <blockquote className="text-[1.0625rem] font-bold">“{line.say}”</blockquote>
          <figcaption className="small mt-1">{line.who}, {line.from}</figcaption>
        </figure>
      )}
      <h2 className="big text-[3.6rem]! lg:text-[6rem]!">{waits && !empty ? "Your lessons come first" : empty ? (did ? "You did today" : "Nothing for today") : "That is all for today"}</h2>
      <p className="soft max-w-xl text-[1.0625rem]">
        {waits && !empty
          ? `Discipline mode is on. You promised ${s.promise.n === 1 ? "1 lesson" : `${s.promise.n} lessons`} a day, and ${did} ${did === 1 ? "is" : "are"} done. Then today’s videos open.`
          : empty
          ? did
            ? gentle
              ? "Your feed is empty on purpose. The next step arrives tomorrow."
              : "Done. Next step tomorrow."
            : "Add a path you want to get better at, or come back tomorrow."
          : "This is a good place to stop. Pick one lesson and try it for real."}
      </p>
      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
        {cards > 0 && <Link to="/cards/today" className="btn">Practise my flash cards</Link>}
        {waits && !empty ? <button type="button" className={`btn ${cards ? "line" : ""}`} onClick={onBack}>Do my next lesson</button> : <Link to="/progress" className={`btn ${cards ? "line" : ""}`}>See how far I’ve come</Link>}
        {onMore && <button type="button" className="btn line" onClick={onMore}>Keep going, 5 more videos</button>}
      </div>
      <div className="flex flex-wrap gap-2">
        <Link to="/journal" className="chip inline-flex items-center">Write in my journal</Link>
        <Link to="/games" className="chip inline-flex items-center">Play a mind game</Link>
        <Link to="/areas" className="chip inline-flex items-center">Learn something else</Link>
        {waits && <Link to="/discipline" className="chip inline-flex items-center">Change my promise</Link>}
      </div>
    </section>
  );
}
