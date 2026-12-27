import assert from "node:assert/strict";
import { test } from "node:test";
import { decks } from "../src/content/cards.js";
import { paths } from "../src/content/paths.js";
import { answer, dueCount, round } from "../src/lib/cards.js";
import { addDays, defaults } from "../src/lib/engine.js";
import { merge } from "../src/lib/sync.js";

const D = "2026-12-27";

test("a card joins after its lesson, and any deck can be opened early", () => {
  assert.equal(dueCount(defaults, D), 0);
  const s = { ...defaults, levels: { invest: 2 } };
  assert.deepEqual(round(s, D).map((c) => c.id), ["invest:0", "invest:1"]);
  assert.equal(round(defaults, D, "law").length, 10);
  for (const [id, d] of Object.entries(decks)) for (const [q, a, n] of d.cards) assert.ok(q && a && (n === undefined || paths[id].lessons[n]), q);
});

test("a known card waits longer each time, and a hard one comes back tomorrow and first", () => {
  let s = { ...defaults, levels: { invest: 2 } };
  let day = D;
  for (const gap of [1, 3, 7, 16, 35, 35]) {
    s = answer(s, "invest:0", true, day);
    assert.equal(s.cards["invest:0"].due, addDays(day, gap));
    day = s.cards["invest:0"].due;
  }
  s = answer(s, "invest:1", false, day);
  assert.equal(s.cards["invest:1"].due, addDays(day, 1));
  assert.deepEqual(round(s, addDays(day, 40)).map((c) => c.id), ["invest:1", "invest:0"]);
});

test("own cards sync, and a removed card stays removed", () => {
  const local = { ...defaults, started: true, mine: { x: { q: "", a: "", at: "2026-12-27T10:00:00Z" } } };
  const cloud = { ...defaults, started: true, mine: { x: { q: "old", a: "a", at: "2026-12-27T09:00:00Z" }, y: { q: "new", a: "b", at: "2026-12-27T09:00:00Z" } } };
  assert.deepEqual(round(merge(local, cloud, D), D).map((c) => c.q), ["new"]);
});
