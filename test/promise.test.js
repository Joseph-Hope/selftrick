import assert from "node:assert/strict";
import { test } from "node:test";
import { defaults, finish, openDay, visible } from "../src/lib/engine.js";
import { isKept, promise } from "../src/lib/promise.js";
import { merge, toCloud } from "../src/lib/sync.js";

const D = "2026-12-28";
const start = () => openDay({ ...defaults, started: true, picks: ["invest", "rich"] }, D);
const next = (s, day = D) => finish(s, visible(s).find((i) => i.kind !== "film"), day);

test("the videos wait until the promised lessons are done, and the next day starts fresh", () => {
  let s = promise(start(), { on: true, n: 2 }, D);
  assert.equal(isKept(s, D), false);
  s = next(s);
  assert.equal(isKept(s, D), false);
  s = next(s);
  assert.deepEqual(s.kept, [D]);
  assert.equal(isKept(s, D), true);
  assert.equal(isKept(openDay(s, "2026-12-29"), "2026-12-29"), false);
  assert.equal(isKept(promise(openDay(s, "2026-12-29"), { on: false }, "2026-12-29"), "2026-12-29"), true);
});

test("a promise counts lessons done before it was made, and never asks for more lessons than there are", () => {
  assert.equal(isKept(promise(next(start()), { on: true }, D), D), true);
  const last = { ...start(), day: { date: D, did: [], queue: [{ id: "invest", lesson: 0, kind: "next" }] } };
  assert.equal(isKept(next(promise(last, { on: true, n: 3 }, D)), D), true);
});

test("without a promise nothing is counted, and kept days from two devices come together", () => {
  assert.deepEqual(next(start()).kept, []);
  const a = { ...promise(start(), { on: true }, D), kept: ["2026-12-26"] };
  assert.deepEqual(merge(a, toCloud({ ...a, kept: ["2026-12-27"] }), D).kept, ["2026-12-26", "2026-12-27"]);
});
