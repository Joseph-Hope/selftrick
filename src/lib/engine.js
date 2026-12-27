// The rules behind the feed. Everything here is a plain function: state in, new state out.
// No AI and no network. Days are written "YYYY-MM-DD" in the person's own time zone.
import { byGoal, greatOf, greats, topics } from "../content/greats.js";
import { film, paths } from "../content/paths.js";
import { journeys } from "../content/journeys.js";

const GAPS = [2, 5, 12, 30]; // days until a learned lesson is checked again
const RESTS = 2; // rest days a week that keep a streak alive
const MAX_WISHES = 3;

export const defaults = {
  v: 1,
  started: false,
  prefs: { night: null, calm: false, letters: "standard", size: 1, sound: true, tone: "gentle", perDay: 6, streak: true, clips: true, autoplay: null, adhd: false, quiet: "off", quietFrom: "21:00", quietTo: "07:00" },
  problem: null,
  plan: null, // { block, when, since }
  picks: [],
  levels: {},
  wins: [], // every lesson finished: { id, lesson, on }
  learned: {}, // "piano:0" -> { on, due, gap }
  day: null, // { date, queue: [{ id, lesson, kind, slow }], did: [] }
  journeyDay: null,
  last: null,
  active: [],
  checks: 0,
  sessions: 0,
  filmDone: false,
  saved: [],
  thoughts: [],
  log: [], // daily checks: { id, day, about, n, what }. They stay on the device.
  seen: [], // YouTube ids of the short videos watched
  clips: null, // the short videos in today's feed: { date, ids }
  hidden: [], // YouTube ids of the videos this person reported
  notes: {}, // "piano:0" or "video:<id>" -> { text, at }. An empty text means it was removed.
  cards: {}, // flash cards met so far: id -> { gap, due, at }
  mine: {}, // the person's own flash cards: id -> { q, a, at }. An empty question means it was removed.
  wishes: [],
  spend: [],
  focus: null,
};

/** Is Do not disturb on at this time? The hours may cross midnight. */
export function isQuiet({ quiet, quietFrom: from, quietTo: to }, d = new Date()) {
  if (quiet !== "hours") return quiet === "on";
  const now = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
  return from <= to ? now >= from && now < to : now >= from || now < to;
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const num = (key) => Math.round(Date.parse(`${key}T00:00:00Z`) / 864e5);
export const addDays = (key, n) => new Date((num(key) + n) * 864e5).toISOString().slice(0, 10);
export const daysBetween = (a, b) => num(b) - num(a);
const weekday = (key) => (num(key) + 3) % 7; // Monday is 0
const weekOf = (key) => addDays(key, -weekday(key));

/** Journeys are shown one week of seven steps at a time. Other paths are shown whole. `n` counts lessons from 0. */
export const stretch = (id, n) =>
  paths[id].journey ? { week: Math.floor(n / 7) + 1, n: n % 7, of: 7 } : { week: 0, n, of: paths[id].lessons.length };

export const levelOf = (s, id) => Math.min(s.levels[id] ?? 0, paths[id].lessons.length);
export const journeyOf = (s) => (s.plan && s.problem ? journeys[s.problem] : null);
export const journeyWeek = (s, today) => Math.min(9, Math.max(1, Math.floor(daysBetween(s.plan.since, today) / 7) + 1));

/** The paths that fill the feed: the ones picked, plus those that belong to the journey. */
export const feedPaths = (s) => [...new Set([...(journeyOf(s)?.also ?? []), ...s.picks])];

/** Choose the lessons for one day. */
export function buildQueue(s, today, slots) {
  const queue = [];
  const room = () => queue.length < slots;
  const journey = journeyOf(s);

  // 1. The journey comes first, one step a day.
  if (room() && journey && s.journeyDay !== today) {
    const lesson = levelOf(s, journey.path);
    if (lesson < paths[journey.path].lessons.length) queue.push({ id: journey.path, lesson, kind: "next" });
  }
  // 2. Lessons that are due for a quick check. Real-life actions are not replayed.
  const due = Object.entries(s.learned)
    .filter(([, l]) => l.due <= today)
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .slice(0, slots > 3 ? 2 : 1);
  for (const [key] of due) {
    const [id, n] = key.split(":");
    if (room()) queue.push({ id, lesson: Number(n), kind: "check" });
  }
  // 3. The other paths take turns, starting with a different one each day.
  const ids = feedPaths(s);
  const turn = ids.length ? num(today) % ids.length : 0;
  const order = [...ids.slice(turn), ...ids.slice(0, turn)];
  const longest = Math.max(0, ...order.map((id) => paths[id].lessons.length));
  for (let step = 0; step < longest; step++)
    for (const id of order) {
      const lesson = levelOf(s, id) + step;
      if (room() && lesson < paths[id].lessons.length) queue.push({ id, lesson, kind: "next" });
    }
  // 4. One long film sits third, for people learning about money or business.
  if (slots > 3 && !s.filmDone && ids.some((id) => id === "invest" || id === "business")) {
    queue.splice(2, 0, { id: "film", lesson: 0, kind: "film" });
    queue.length = Math.min(queue.length, slots);
  }
  return queue;
}

/** The topics that fit what this person works on, the journey first. */
export const topicsFor = (s) => [...new Set([s.problem, ...feedPaths(s)].flatMap((id) => byGoal[id] ?? []))];

/**
 * Choose today's short videos: two that fit the person's goal and one from another topic, or only one in ADHD mode.
 * Each is the next one not watched yet in its course. A course that was started comes before a new one.
 */
export function pickClips(s, videos, today) {
  const next = new Map(); // course -> its next video
  const started = new Set();
  for (const v of videos) {
    const id = greatOf(v);
    if (!greats[id] || v.seconds >= 240) continue;
    if (s.seen.includes(v.id)) started.add(id);
    else if (!next.has(id)) next.set(id, v.id);
  }
  const turn = (list, by = 0) => list.map((_, i) => list[(num(today) + by + i) % list.length]);
  const fit = topicsFor(s);
  const used = new Set();
  const take = (among, count) => {
    const some = [];
    // One round gives each topic at most one video, so a second round is only for people with few topics.
    for (let round = 0; round < count; round++)
      for (const topic of among) {
        const free = turn([...next.keys()].filter((id) => greats[id].topic === topic && !used.has(id)), round);
        const id = free.find((x) => started.has(x)) ?? free[0];
        if (some.length < count && id) {
          used.add(id);
          some.push(next.get(id));
        }
      }
    return some;
  };
  const rest = turn(Object.keys(topics).filter((t) => !fit.includes(t)));
  const most = s.prefs.adhd ? 1 : 3;
  const ids = take(turn(fit), Math.min(2, most));
  return [...ids, ...take(rest, most - ids.length)];
}

/** Start a new day if the date has changed. */
export function openDay(s, today) {
  if (!s.started || s.day?.date === today) return s;
  return { ...s, day: { date: today, did: [], queue: buildQueue(s, today, s.prefs.perDay) } };
}

/** Fill the rest of today again after the person changes what they want to learn. */
export function refill(s, today) {
  const did = s.day?.date === today ? s.day.did : [];
  const seen = new Set(did);
  const queue = buildQueue(s, today, s.prefs.perDay)
    .filter((i) => !seen.has(itemKey(i)))
    .slice(0, Math.max(0, s.prefs.perDay - did.length));
  return { ...s, day: { date: today, did, queue } };
}

export const itemKey = (i) => `${i.id}:${i.lesson}:${i.kind}`;
/** Later steps on a path stay hidden until the step before them is done. */
export const visible = (s) => (s.day?.queue ?? []).filter((i) => i.kind !== "next" || i.lesson <= levelOf(s, i.id));

const markActive = (s, today) => (s.active.includes(today) ? s : { ...s, active: [...s.active, today].sort() });

/** The person said "I can do it". */
export function finish(s, item, today) {
  const day = { ...s.day, queue: s.day.queue.filter((i) => itemKey(i) !== itemKey(item)), did: [...s.day.did, itemKey(item)] };
  let next = markActive({ ...s, day, last: { ...item } }, today);
  if (item.kind === "film") return { ...next, filmDone: true };
  const key = `${item.id}:${item.lesson}`;
  const { did } = paths[item.id].lessons[item.lesson];
  if (item.kind === "check") {
    const gap = Math.min((s.learned[key]?.gap ?? 0) + 1, GAPS.length - 1);
    return { ...next, checks: s.checks + 1, learned: { ...s.learned, [key]: { ...s.learned[key], gap, due: addDays(today, GAPS[gap]) } } };
  }
  next = { ...next, levels: { ...s.levels, [item.id]: Math.max(levelOf(s, item.id), item.lesson + 1) } };
  next.wins = [...s.wins, { id: item.id, lesson: item.lesson, on: today }];
  if (paths[item.id].journey) next.journeyDay = today;
  if (!did) next.learned = { ...s.learned, [key]: { on: today, gap: 0, due: addDays(today, GAPS[0]) } };
  return next;
}

/** The person said "Not yet": the same lesson comes back later today, slower. A second "Not yet" waits for tomorrow. */
export function later(s, item, today) {
  const rest = s.day.queue.filter((i) => itemKey(i) !== itemKey(item) && !(item.kind === "next" && i.id === item.id && i.kind === "next"));
  const learned =
    item.kind === "check" ? { ...s.learned, [`${item.id}:${item.lesson}`]: { ...s.learned[`${item.id}:${item.lesson}`], gap: 0, due: addDays(today, 1) } } : s.learned;
  if (!item.slow) rest.splice(Math.min(2, rest.length), 0, { ...item, slow: true });
  return { ...s, learned, day: { ...s.day, queue: rest } };
}

/** Why this lesson is in the feed, in one sentence. */
export function reason(s, item) {
  if (item.slow) return "You said not yet, so this is the same step again with more time.";
  if (item.kind === "film") return "You are learning about money or business. This one is long, so watch any part.";
  if (item.kind === "check") return "You learned this a while ago. This checks that it stuck.";
  const p = paths[item.id];
  if (p.journey) {
    const { week, n } = stretch(item.id, item.lesson);
    return `This is step ${n + 1} of the week ${week} lessons in your journey. You get one a day.`;
  }
  if (item.lesson && s.learned[`${item.id}:${item.lesson - 1}`]) return `You finished “${p.lessons[item.lesson - 1].title}”, so this is one step up.`;
  if (item.lesson) return `This is the step you have reached in ${p.name}.`;
  return s.picks.includes(item.id) ? `You chose ${p.name}, and this is the first step.` : `${p.name} goes with your ${journeys[s.problem].name.toLowerCase()} journey.`;
}

/** Active days in a row. Up to two rest days a week do not break it, and today never counts as missed. */
export function streak(active, today) {
  if (!active.length) return 0;
  const on = new Set(active);
  const first = active.reduce((a, b) => (a < b ? a : b));
  const rests = {};
  let count = 0;
  for (let d = on.has(today) ? today : addDays(today, -1); d >= first; d = addDays(d, -1)) {
    if (on.has(d)) count++;
    else {
      const w = weekOf(d);
      rests[w] = (rests[w] ?? 0) + 1;
      if (rests[w] > RESTS) break;
    }
  }
  return count;
}

/** This week, Monday to Sunday, for the progress page. */
export function week(active, today) {
  const start = weekOf(today);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const first = active.length ? active[0] : today;
  const missed = days.filter((d) => d < today && d > first && !active.includes(d)).length;
  return { days: days.map((d) => ({ date: d, on: active.includes(d), today: d === today, future: d > today, before: d < first })), restsLeft: Math.max(0, RESTS - missed) };
}

export const wishRoom = (s) => s.wishes.filter((w) => w.done.length < 3).length < MAX_WISHES;

/** A focus session that was finished or stopped. */
export const endFocus = (s, finished, today) =>
  finished ? markActive({ ...s, focus: null, sessions: s.sessions + 1, last: { kind: "focus", task: s.focus?.task } }, today) : { ...s, focus: null };
