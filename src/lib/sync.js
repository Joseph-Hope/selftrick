// Decides what happens when progress on this device meets progress in the account.
// Plain functions, with the account passed in, so the rules can be tested without a network.
import { defaults, itemKey, refill } from "./engine.js";
import { best } from "./games.js";

// ADHD mode, reading settings, parked thoughts, daily checks and focus sessions are not on these lists. They never leave the device.
const KEYS = ["v", "started", "problem", "plan", "picks", "levels", "wins", "learned", "day", "journeyDay", "active", "checks", "filmDone", "saved", "wishes", "spend", "seen", "liked", "passed", "clips", "hidden", "notes", "cards", "mine", "games", "promise", "kept"];
const PREFS = ["tone", "perDay", "streak", "clips"];
const pick = (from, keys) => Object.fromEntries(keys.filter((k) => from[k] !== undefined).map((k) => [k, from[k]]));

export const toCloud = (s) => ({ ...pick(s, KEYS), prefs: pick(s.prefs, PREFS) });

/** Account progress on this device. What belongs to the device is kept from `local`. */
export const fromCloud = (data, local) => ({ ...local, ...pick(data, KEYS), prefs: { ...local.prefs, ...pick(data.prefs ?? {}, PREFS) } });

const union = (a, b, key = (x) => x) => [...new Map([...a, ...b].map((x) => [key(x), x])).values()];

/** Both sides changed. Keep everything that was done on either; this device wins where only one value fits. */
export function merge(local, data, today) {
  const cloud = fromCloud(data, local);
  if (!local.started) return cloud;
  if (!cloud.started) return local;
  const levels = { ...cloud.levels };
  for (const [id, n] of Object.entries(local.levels)) levels[id] = Math.max(n, levels[id] ?? 0);
  const learned = { ...cloud.learned };
  for (const [k, l] of Object.entries(local.learned)) if (!learned[k] || l.due > learned[k].due) learned[k] = l;
  const newest = (a, b) => {
    const all = { ...a };
    for (const [k, n] of Object.entries(b)) if (!all[k] || n.at > all[k].at) all[k] = n;
    return all;
  };
  const did = (s) => (s.day?.date === today ? s.day.did : []);
  const next = {
    ...local,
    problem: local.problem ?? cloud.problem,
    plan: local.plan ?? cloud.plan,
    picks: union(cloud.picks, local.picks),
    levels,
    learned,
    wins: union(cloud.wins, local.wins, (w) => `${w.id}:${w.lesson}`).sort((a, b) => a.on.localeCompare(b.on)),
    journeyDay: [cloud.journeyDay, local.journeyDay].filter(Boolean).sort().at(-1) ?? null,
    active: union(cloud.active, local.active).sort(),
    checks: Math.max(cloud.checks, local.checks),
    filmDone: cloud.filmDone || local.filmDone,
    saved: union(cloud.saved, local.saved),
    seen: union(cloud.seen, local.seen),
    liked: union(cloud.liked, local.liked),
    passed: union(cloud.passed, local.passed),
    hidden: union(cloud.hidden, local.hidden),
    notes: newest(cloud.notes, local.notes),
    cards: newest(cloud.cards, local.cards),
    mine: newest(cloud.mine, local.mine),
    promise: local.promise ?? cloud.promise,
    kept: union(cloud.kept, local.kept).sort(),
    games: best(cloud.games, local.games),
    wishes: union(cloud.wishes, local.wishes, (w) => w.id),
    spend: union(cloud.spend, local.spend, (x) => x.id),
  };
  const done = union(did(cloud), did(local));
  const merged = refill({ ...next, day: { date: today, queue: [], did: done } }, today);
  return { ...merged, day: { ...merged.day, queue: merged.day.queue.filter((i) => !done.includes(itemKey(i))) } };
}

/**
 * Bring this device and the account together once.
 * `api.load()` gives `{ data, rev }` or null. `api.save(data, rev)` gives the new rev, or null if another device saved first.
 * `meta` is what this device remembers: `{ user, rev, dirty }`.
 */
export async function syncOnce({ api, user, meta, local, today }) {
  for (let tries = 0; tries < 4; tries++) {
    const row = await api.load();
    if (row && row.data.v !== defaults.v) throw new Error("newer version");
    const mine = meta?.user === user;
    // The progress on this device belongs to someone else, so it must not end up in this account.
    const own = meta?.user && !mine ? defaults : local;
    let next = own;
    let push = own.started;
    if (row && mine && row.rev === meta.rev) push = meta.dirty;
    else if (row && (!own.started || (mine && !meta.dirty))) [next, push] = [fromCloud(row.data, own), false];
    else if (row) next = merge(own, row.data, today);
    if (!push) return { state: next, rev: row?.rev ?? 0 };
    const rev = await api.save(toCloud(next), row?.rev ?? 0);
    if (rev) return { state: next, rev };
  }
  throw new Error("busy");
}
