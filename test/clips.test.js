import assert from "node:assert/strict";
import { test } from "node:test";
import { byGoal, greatOf, greats, topics } from "../src/content/greats.js";
import { moreClips, planClips, taste } from "../src/lib/clips.js";
import { defaults, openDay } from "../src/lib/engine.js";

const D = "2026-12-28";
const v = (id, by, title = "x", seconds = 60) => ({ id, path: `by-${by}`, title, seconds });
const all = Object.keys(greats).flatMap((k) => Array.from({ length: 6 }, (_, i) => v(`${k}${i}`, k)));
const s = openDay({ ...defaults, started: true, problem: "money", plan: { since: D }, picks: ["business"] }, D);
const topicOf = (id) => greats[greatOf(all.find((x) => x.id === id))].topic;

test("each lesson is followed by its own video, then one on its topic, then sometimes something different", () => {
  const own = new Map([["money:0", { id: "own", path: "money", lesson: 0 }]]);
  const { by } = planClips(s, all, own, D);
  assert.equal(by["money:0"][0], "own");
  assert.equal(topicOf(by["money:0"][1]), "Money");
  const ids = Object.values(by).flat();
  assert.equal(new Set(ids).size, ids.length);
  const fit = [...byGoal.money, ...byGoal.business];
  const other = ids.filter((id) => id !== "own" && !fit.includes(topicOf(id)));
  assert.ok(other.length >= 1 && other.length < ids.length / 2);
  for (const t of Object.values(byGoal).flat()) assert.ok(t in topics, t);
});

test("a video about the lesson comes before one that is only on the topic", () => {
  const some = [v("a", "centonomy", "Our story"), v("b", "centonomy", "Write down your spending")];
  assert.deepEqual(planClips(s, some, new Map(), D).by["money:0"], ["b"]);
});

test("the choice stays the same all day, and new lessons get their own", () => {
  const clips = planClips(s, all, new Map(), D);
  const later = { ...s, clips, seen: [clips.by["money:0"][0]] };
  assert.equal(planClips(later, all, new Map(), D), clips);
  const day = { ...s.day, queue: [...s.day.queue, { id: "health", lesson: 0, kind: "next" }] };
  const next = planClips({ ...later, day }, all, new Map(), D);
  assert.deepEqual(next.by["money:0"], clips.by["money:0"]);
  assert.ok(["Fitness", "Food and meals"].includes(topicOf(next.by["health:0"][0])));
  // The older shape of this list is replaced.
  assert.ok(planClips({ ...s, clips: { date: D, ids: ["x"] } }, all, new Map(), D).by["money:0"].length);
});

test("likes bring more of a topic, and two times not for me keeps it away", () => {
  const liked = { ...s, liked: ["vinh0", "ted0"], passed: ["adriene0", "blender0"] };
  assert.equal(taste(liked, all)["Public speaking"], 2);
  let x = { ...liked, clips: planClips(liked, all, new Map(), D) };
  for (let i = 0; i < 3; i++) x = { ...x, clips: moreClips(x, all, D) };
  const got = [...Object.values(x.clips.by).flat(), ...x.clips.more].map(topicOf);
  assert.equal(x.clips.more.length, 15);
  assert.ok(got.filter((t) => t === "Public speaking").length >= 3);
  assert.ok(!got.includes("Fitness"));
});

test("ADHD mode gives one video a lesson, and nothing breaks when the videos run out", () => {
  const adhd = { ...s, prefs: { ...s.prefs, adhd: true } };
  for (const ids of Object.values(planClips(adhd, all, new Map(), D).by)) assert.ok(ids.length <= 1);
  const seen = { ...s, seen: all.map((x) => x.id) };
  const clips = planClips(seen, all, new Map(), D);
  assert.deepEqual(Object.values(clips.by).flat(), []);
  assert.deepEqual(moreClips({ ...seen, clips }, all, D).more, []);
});
