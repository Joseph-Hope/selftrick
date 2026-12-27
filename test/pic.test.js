import assert from "node:assert/strict";
import { test } from "node:test";
import { GET } from "../api/pic.js";

test("the picture address accepts only a video id and sends nothing about the person", async (t) => {
  const asked = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    asked.push([url, options.headers]);
    return new Response("x", { status: url.includes("missing") ? 404 : 200, headers: { "content-type": "image/jpeg" } });
  });
  const get = (id) => GET(new Request(`https://s.app/api/pic?id=${encodeURIComponent(id)}`, { headers: { cookie: "a=b", "x-forwarded-for": "1.2.3.4" } }));
  for (const bad of ["", "../../../etc", "abcdefghijk/x", "abcdefghijkl"]) assert.equal((await get(bad)).status, 400);
  assert.equal(asked.length, 0);
  assert.equal((await get("abcdefghij_")).status, 200);
  assert.deepEqual(asked, [["https://i.ytimg.com/vi/abcdefghij_/hqdefault.jpg", undefined]]);
  assert.equal((await get("missing----")).status, 404);
});
