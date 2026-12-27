import assert from "node:assert/strict";
import { test } from "node:test";
import * as e from "../src/lib/engine.js";
import { fromCloud, merge, syncOnce, toCloud } from "../src/lib/sync.js";

const D = "2026-12-28";
const begin = (x = {}) => e.openDay({ ...e.defaults, started: true, picks: ["piano"], ...x }, D);
const step = (s) => e.finish(s, e.visible(s).find((i) => i.kind === "next"), D);
/** An account in memory, with the same rule as the real one: a save on top of an old version is refused. */
const account = (row = null) => ({
  row,
  saves: 0,
  async load() {
    return this.row && structuredClone(this.row);
  },
  async save(data, rev) {
    if ((this.row?.rev ?? 0) !== rev) return null;
    this.saves++;
    this.row = { data: structuredClone(data), rev: rev + 1 };
    return rev + 1;
  },
});
const sync = (api, local, meta, user = "ana") => syncOnce({ api, user, meta, local, today: D });

test("health hints and parked thoughts never leave the device", () => {
  const s = begin({ thoughts: [{ id: "1", text: "secret" }], log: [{ id: "2", day: D, about: "stress", n: 5, what: "secret" }], sessions: 4, focus: { task: "secret" }, prefs: { ...e.defaults.prefs, adhd: true, letters: "easy", calm: true } });
  const text = JSON.stringify(toCloud(s));
  for (const word of ["secret", "adhd", "easy", "calm", "sessions", "log"]) assert.ok(!text.includes(word), word);
  const back = fromCloud(toCloud(begin()), s);
  assert.equal(back.prefs.adhd, true);
  assert.equal(back.thoughts.length, 1);
});

test("the first sign-in saves this device, and a new device gets it back", async () => {
  const api = account();
  const s = step(begin());
  const { rev } = await sync(api, s, null);
  assert.equal(rev, 1);
  const fresh = await sync(api, e.defaults, null);
  assert.deepEqual(toCloud(fresh.state), toCloud(s));
  assert.equal(api.saves, 1);
});

test("a device with nothing new takes the account's version, deletions included", async () => {
  const wish = { id: "w", title: "x", done: [] };
  const api = account({ data: toCloud(begin()), rev: 5 });
  const { state } = await sync(api, begin({ wishes: [wish] }), { user: "ana", rev: 4, dirty: false });
  assert.equal(state.wishes.length, 0);
  assert.equal(api.saves, 0);
});

test("changes on two devices are both kept, and a lesson done on one is not asked again", async () => {
  const base = begin({ picks: ["piano", "invest"] });
  const [a, b] = ["piano", "invest"].map((id) => e.finish(base, e.visible(base).find((i) => i.id === id), D));
  const api = account({ data: toCloud(a), rev: 2 });
  const { state } = await sync(api, b, { user: "ana", rev: 1, dirty: true });
  assert.equal(e.levelOf(state, "piano"), 1);
  assert.equal(e.levelOf(state, "invest"), 1);
  assert.equal(state.wins.length, 2);
  assert.ok(!state.day.queue.some((i) => state.day.did.includes(e.itemKey(i))));
  assert.ok(state.day.queue.length + state.day.did.length <= state.prefs.perDay);
  assert.equal(api.row.rev, 3);
});

test("another device saving at the same moment loses nothing", async () => {
  const api = account({ data: toCloud(begin()), rev: 1 });
  const { load } = api;
  let first = true;
  api.load = async function () {
    const row = await load.call(this);
    if (first) this.row = { data: toCloud(begin({ wishes: [{ id: "other", title: "x", done: [] }] })), rev: 2 };
    first = false;
    return row;
  };
  const { state } = await sync(api, begin({ wishes: [{ id: "mine", title: "y", done: [] }] }), { user: "ana", rev: 1, dirty: true });
  assert.deepEqual(state.wishes.map((w) => w.id).sort(), ["mine", "other"]);
  assert.equal(api.row.rev, 3);
});

test("one person's progress never lands in another person's account", async () => {
  const api = account();
  const { state } = await sync(api, step(begin()), { user: "ana", rev: 3, dirty: true }, "ben");
  assert.equal(state.started, false);
  assert.equal(api.saves, 0);
});

test("progress from a newer app version is left alone", async () => {
  await assert.rejects(sync(account({ data: { v: 2 }, rev: 1 }), begin(), null), /newer/);
});

test("merging with a device that has not started keeps the account", () => {
  assert.deepEqual(toCloud(merge(e.defaults, toCloud(begin()), D)), toCloud(begin()));
});

test("notes and watched videos follow the person, and the newest note wins", () => {
  const note = (text, at) => ({ text, at });
  const a = begin({ seen: ["one"], notes: { "piano:0": note("old", "1"), "video:x": note("", "5") } });
  const b = begin({ seen: ["two"], notes: { "piano:0": note("new", "2"), "video:x": note("removed later", "4"), "money:1": note("mine", "1") } });
  const m = merge(a, toCloud(b), D);
  assert.deepEqual(m.seen.sort(), ["one", "two"]);
  assert.deepEqual(m.notes, { "piano:0": note("new", "2"), "video:x": note("", "5"), "money:1": note("mine", "1") });
});
