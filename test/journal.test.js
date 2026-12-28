import assert from "node:assert/strict";
import { test } from "node:test";
import { compare } from "../src/lib/journal.js";

test("the newest version of an entry wins, and one that never left the device is not sent when it is removed", () => {
  const e = (id, at, gone = false) => ({ id, at, gone });
  const local = [e("new", "2026-12-28T10:00:00Z"), e("same", "2026-12-28T10:00:00.000Z"), e("mine", "2026-12-28T12:00:00Z"), e("theirs", "2026-12-28T09:00:00Z"), e("never", "2026-12-28T10:00:00Z", true), e("removed", "2026-12-28T12:00:00Z", true)];
  const remote = [e("same", "2026-12-28T10:00:00+00:00"), e("mine", "2026-12-28T11:00:00+00:00"), e("theirs", "2026-12-28T11:00:00+00:00"), e("other", "2026-12-28T11:00:00+00:00"), e("removed", "2026-12-28T11:00:00+00:00")];
  const { push, pull } = compare(local, remote);
  assert.deepEqual(push.map((x) => x.id), ["new", "mine", "removed"]);
  assert.deepEqual(compare([{ ...e("pic", "2026-12-28T10:00:00Z"), img: "x" }, e("text", "2026-12-28T10:00:00Z")], []).push.map((x) => x.id), ["text", "pic"]);
  assert.deepEqual(pull, ["theirs", "other"]);
});
