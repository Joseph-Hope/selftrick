import assert from "node:assert/strict";
import { test } from "node:test";
import { byGoal, topics } from "../src/content/greats.js";
import { journeys } from "../src/content/journeys.js";
import { paths } from "../src/content/paths.js";
import { ways } from "../src/content/ways.js";
import * as e from "../src/lib/engine.js";

const D = "2026-12-28"; // a Monday
const begin = (x = {}) => e.openDay({ ...e.defaults, started: true, ...x }, D);
const money = { problem: "money", plan: { block: "moment", when: "Morning", since: D } };
const names = (s) => e.visible(s).map((i) => `${i.id}${i.lesson}`);

test("a day never holds more lessons than the person chose", () => {
  for (const perDay of [3, 6]) {
    const s = begin({ prefs: { ...e.defaults.prefs, perDay }, picks: Object.keys(paths).filter((p) => p !== "money"), ...money });
    assert.equal(s.day.queue.length, perDay);
  }
});

test("the journey comes first and gives one step a day", () => {
  let s = begin(money);
  assert.equal(s.day.queue[0].id, "money");
  s = e.finish(s, s.day.queue[0], D);
  assert.ok(!e.refill(s, D).day.queue.some((i) => i.id === "money"));
  s = e.openDay(s, e.addDays(D, 1));
  assert.deepEqual([s.day.queue[0].id, s.day.queue[0].lesson], ["money", 1]);
});

test("'I can do it' opens the next step, which was hidden before", () => {
  let s = begin({ picks: ["piano"] });
  assert.deepEqual(names(s), ["piano0"]);
  s = e.finish(s, s.day.queue[0], D);
  assert.deepEqual(names(s), ["piano1"]);
  assert.equal(e.levelOf(s, "piano"), 1);
});

test("'Not yet' brings the same step back slower, then leaves it for tomorrow", () => {
  let s = begin({ picks: ["piano"] });
  s = e.later(s, s.day.queue[0], D);
  assert.deepEqual(s.day.queue, [{ id: "piano", lesson: 0, kind: "next", slow: true }]);
  s = e.later(s, s.day.queue[0], D);
  assert.equal(s.day.queue.length, 0);
  s = e.openDay(s, e.addDays(D, 1));
  assert.equal(names(s)[0], "piano0");
});

test("a learned lesson returns for a check, with longer gaps each time", () => {
  let s = begin({ picks: ["piano"] });
  s = e.finish(s, s.day.queue[0], D);
  assert.equal(s.learned["piano:0"].due, "2026-12-30");
  s = e.openDay(s, "2026-12-30");
  const check = s.day.queue.find((i) => i.kind === "check");
  s = e.finish(s, check, "2026-12-30");
  assert.equal(s.learned["piano:0"].due, "2027-01-04");
  assert.equal(s.checks, 1);
});

test("a failed check returns the next day and never lowers the level", () => {
  let s = begin({ picks: ["piano"] });
  s = e.finish(s, s.day.queue[0], D);
  s = e.openDay(s, "2026-12-30");
  s = e.later(s, s.day.queue.find((i) => i.kind === "check"), "2026-12-30");
  assert.equal(s.learned["piano:0"].due, "2026-12-31");
  assert.equal(e.levelOf(s, "piano"), 1);
});

test("changing paths during the day keeps what was already done", () => {
  let s = begin({ picks: ["piano"] });
  s = e.finish(s, s.day.queue[0], D);
  s = e.refill({ ...s, picks: ["piano", "health"] }, D);
  assert.equal(s.day.did.length, 1);
  assert.ok(s.day.queue.length + 1 <= 6);
  assert.ok(s.day.queue.some((i) => i.id === "health"));
});

test("every path can be finished without getting stuck", () => {
  let s = begin({ ...money, picks: ["piano", "business", "health", "people"] });
  let day = D;
  for (let i = 0; i < 30; i++) {
    while (e.visible(s).length) s = e.finish(s, e.visible(s)[0], day);
    assert.equal(s.day.queue.length, 0);
    day = e.addDays(day, 1);
    s = e.openDay(s, day);
  }
  for (const id of ["money", ...e.feedPaths(s)]) assert.equal(e.levelOf(s, id), paths[id].lessons.length, id);
});

test("two rest days a week keep the streak, a third breaks it", () => {
  assert.equal(e.streak(["2026-12-28", "2026-12-31"], "2026-12-31"), 2);
  assert.equal(e.streak(["2026-12-28", "2027-01-01"], "2027-01-01"), 1);
  assert.equal(e.streak(["2026-12-28"], "2026-12-29"), 1, "today is not a missed day");
  assert.equal(e.streak([], D), 0);
});

test("days work across a new year and the week starts on Monday", () => {
  assert.equal(e.addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(e.week([D], "2026-12-30").days[0].date, D);
  assert.equal(e.week([D], "2026-12-30").restsLeft, 1);
});

test("the content is complete", () => {
  for (const [id, p] of Object.entries(paths))
    for (const l of p.lessons) {
      assert.ok(l.title && l.tip && l.can, `${id}: ${l.title}`);
      assert.ok(l.notes || l.breath || (l.words?.length === 3 && l.say?.length === 2), `${id}: ${l.title}`);
    }
  for (const j of Object.values(journeys)) if (j.path) assert.ok(paths[j.path].journey);
  for (const w of Object.values(ways)) assert.equal(w.steps.length, 3);
});

test("every item in the feed can explain itself", () => {
  const s = begin({ ...money, picks: ["piano"] });
  for (const i of s.day.queue) assert.ok(!/undefined/.test(e.reason(s, i)));
});

test("each journey starts with its own path and its own first week", () => {
  for (const [problem, j] of Object.entries(journeys).filter(([, j]) => j.path)) {
    const s = begin({ problem, plan: { block: "moment", when: "Morning", since: D } });
    assert.equal(s.day.queue[0].id, j.path);
    assert.equal(paths[j.path].lessons.length % 7, 0);
    assert.ok(new Set(paths[j.path].lessons.map((l) => l.title)).size === paths[j.path].lessons.length);
    for (const i of s.day.queue) assert.ok(!/undefined/.test(e.reason(s, i)));
  }
});

test("a journey shows one week at a time", () => {
  assert.deepEqual(e.stretch("money", 6), { week: 1, n: 6, of: 7 });
  assert.deepEqual(e.stretch("money", 7), { week: 2, n: 0, of: 7 });
  assert.deepEqual(e.stretch("piano", 2), { week: 0, n: 2, of: paths.piano.lessons.length });
});

test("the feed gets the next video of a course, fits the goal, and stays small", () => {
  const v = (id, by, seconds = 60) => ({ id, path: `by-${by}`, seconds });
  const all = [v("h1", "hormozi"), v("h2", "hormozi"), v("s1", "sanchez"), v("c1", "centonomy"), v("c0", "centonomy", 900), v("n1", "nippard"), v("x", "nobody")];
  const s = { ...e.defaults, problem: "money", plan: null };
  const got = e.pickClips(s, all, "2026-12-27");
  assert.equal(got.length, 3);
  assert.ok(got.includes("c1") && got.includes("n1"));
  assert.deepEqual(got, e.pickClips(s, all, "2026-12-27"));
  // A course that was started goes on, on any day.
  for (const day of ["2026-12-27", "2026-12-28"]) assert.ok(e.pickClips({ ...s, seen: ["h1"] }, all, day).includes("h2"));
  assert.equal(e.pickClips({ ...s, prefs: { ...s.prefs, adhd: true } }, all, "2026-12-27").length, 1);
  assert.deepEqual(e.pickClips({ ...s, seen: all.map((x) => x.id) }, all, "2026-12-27"), []);
  for (const t of Object.values(byGoal).flat()) assert.ok(t in topics, t);
});

test("do not disturb follows the hours, also past midnight", () => {
  const at = (h, m = 0) => new Date(2026, 11, 27, h, m);
  const on = (from, to, d) => e.isQuiet({ quiet: "hours", quietFrom: from, quietTo: to }, d);
  assert.deepEqual([at(20, 59), at(21), at(3), at(6, 59), at(7)].map((d) => on("21:00", "07:00", d)), [false, true, true, true, false]);
  assert.deepEqual([at(8, 59), at(9), at(17)].map((d) => on("09:00", "17:00", d)), [false, true, false]);
  assert.equal(e.isQuiet({ quiet: "on" }), true);
  assert.equal(e.isQuiet(e.defaults.prefs), false);
});
