// Which videos go in the feed, and where. Plain rules, no AI: each lesson is followed by videos that go with it, and
// now and then one from another topic to see if the person likes it.
import { byGoal, greatOf, greats, topics } from "../content/greats.js";
import { paths } from "../content/paths.js";
import { feedPaths } from "./engine.js";

const MORE = 5; // videos added each time the person chooses to keep going
const SMALL = new Set("about after again before could every first from have into just like more most much only other over some than that their them then there these they thing things this three time today what when where which will with without would write your week make minutes think people".split(" "));

/** The words of a text that say what it is about, without their endings. */
const words = (text) => new Set((text.toLowerCase().match(/[a-z]{4,}/g) ?? []).filter((w) => !SMALL.has(w)).map((w) => w.replace(/(ings?|ed|es|s)$/, "").slice(0, 6)));

/** The topics that fit what this person works on, the journey first. */
export const topicsFor = (s) => [...new Set([s.problem, ...feedPaths(s)].flatMap((id) => byGoal[id] ?? []))];

/** How much a person likes each topic: one up for each Like, one down for each Not for me. */
export function taste(s, videos) {
  const score = Object.fromEntries(Object.keys(topics).map((t) => [t, 0]));
  for (const v of videos) {
    const t = greats[greatOf(v)]?.topic;
    if (t && s.liked.includes(v.id)) score[t]++;
    if (t && s.passed.includes(v.id)) score[t]--;
  }
  return score;
}

/** Takes videos one by one: the next one in a course, never the same one twice, and not the same person twice in a row. */
function picker(s, videos, used) {
  const free = videos.filter((v) => greats[greatOf(v)] && v.seconds < 240 && !used.has(v.id) && !s.seen.includes(v.id) && !s.passed.includes(v.id));
  const like = taste(s, videos);
  let last;
  const take = (among, about) => {
    const queue = new Map(); // person -> how many of their videos come before this one
    let best;
    for (const v of free) {
      const who = greatOf(v);
      const topic = greats[who].topic;
      if (used.has(v.id) || !among.includes(topic)) continue;
      const place = queue.get(who) ?? 0;
      queue.set(who, place + 1);
      const same = about ? [...words(v.title)].filter((w) => about.has(w)).length : 0;
      const points = same * 3 + Math.max(-2, Math.min(2, like[topic])) - place * 0.5 - (who === last ? 4 : 0) - among.indexOf(topic) * 0.4;
      if (!best || points > best.points) best = { v, points, who };
    }
    if (!best) return [];
    used.add(best.v.id);
    last = best.who;
    return [best.v.id];
  };
  // Another topic: the ones liked before come first, then ones never judged. One that was turned down twice stays away.
  const other = (fit, turn) => {
    const rest = Object.keys(topics).filter((t) => !fit.includes(t) && like[t] > -2);
    if (!rest.length) return [];
    const order = [...rest.slice(turn % rest.length), ...rest.slice(0, turn % rest.length)].sort((a, b) => like[b] - like[a]);
    for (const t of order) {
      const got = take([t]);
      if (got.length) return got;
    }
    return [];
  };
  return { take, other };
}

export const dayNumber = (date) => Math.round(Date.parse(`${date}T00:00:00Z`) / 864e5);
const inUse = (c) => new Set([...Object.values(c.by).flat(), ...c.more]);

/** Give every lesson of today its videos. What was chosen earlier today stays as it is. `own` maps "path:lesson" to that lesson's video. */
export function planClips(s, videos, own, today) {
  const old = s.clips?.date === today && s.clips.by ? s.clips : { date: today, by: {}, more: [] };
  const missing = s.day.queue.filter((i) => i.kind !== "film" && !old.by[`${i.id}:${i.lesson}`]);
  if (!missing.length) return s.clips?.by && s.clips.date === today ? s.clips : old;
  const by = { ...old.by };
  const { take, other } = picker(s, videos, inUse(old));
  for (const { id, lesson } of missing) {
    const key = `${id}:${lesson}`;
    const l = paths[id].lessons[lesson];
    const first = own.get(key);
    const ids = first && !s.seen.includes(first.id) && !s.passed.includes(first.id) ? [first.id] : [];
    const fit = byGoal[id] ?? [];
    if (!s.prefs.adhd || !ids.length) ids.push(...take(fit, words(`${l.title} ${l.tip} ${l.can}`)));
    const place = Object.keys(by).length;
    if (!s.prefs.adhd && place % 2 === 1) ids.push(...other(topicsFor(s), dayNumber(today) + place));
    by[key] = ids;
  }
  return { ...old, by };
}

/** The person reached the end and chose to keep going. */
export function moreClips(s, videos, today) {
  const { take, other } = picker(s, videos, inUse(s.clips));
  const fit = topicsFor(s);
  const start = dayNumber(today) + s.clips.more.length;
  const ids = [];
  for (let i = 0; i < MORE; i++) {
    const got = i % 2 === 1 ? other(fit, start + i) : take(fit);
    ids.push(...(got.length ? got : i % 2 === 1 ? take(fit) : other(fit, start + i)));
  }
  return { ...s.clips, more: [...s.clips.more, ...ids] };
}
