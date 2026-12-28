// Runs the real database rules in a small Postgres, with stand-ins for the parts Supabase adds.
import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { defaults } from "../src/lib/engine.js";
import { toCloud } from "../src/lib/sync.js";

const ANA = "00000000-0000-0000-0000-00000000000a";
const BEN = "00000000-0000-0000-0000-00000000000b";
const dir = new URL("../supabase/migrations/", import.meta.url);

async function start() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth; grant usage on schema auth to anon, authenticated;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.user', true), '')::uuid $$;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    insert into auth.users values ('${ANA}'), ('${BEN}');`);
  for (const f of readdirSync(dir).sort()) await db.exec(readFileSync(new URL(f, dir), "utf8"));
  const as = (user, sql, values) =>
    db.transaction(async (t) => {
      await t.exec(`set local role ${user ? "authenticated" : "anon"}; select set_config('app.user', '${user ?? ""}', true);`);
      return (await t.query(sql, values)).rows;
    });
  const save = (user, data, owner = user) => as(user, "insert into progress (user_id, data) values ($1, $2) returning rev", [owner, data]);
  return { db, as, save };
}
const mine = toCloud({ ...defaults, started: true });

test("nobody can read, change or delete another person's progress", async () => {
  const { as, save } = await start();
  await save(ANA, mine);
  assert.equal((await as(ANA, "select * from progress")).length, 1);
  assert.equal((await as(BEN, "select * from progress")).length, 0);
  assert.equal((await as(BEN, "update progress set rev = 9 returning rev")).length, 0);
  assert.equal((await as(BEN, "delete from progress returning rev")).length, 0);
  await assert.rejects(save(BEN, mine, ANA), /row-level security/);
  await save(BEN, mine);
  await assert.rejects(as(BEN, `update progress set user_id = '${ANA}'`), /row-level security/);
});

test("someone who is not signed in reaches nothing", async () => {
  const { as } = await start();
  await assert.rejects(as(null, "select * from progress"), /permission denied/);
  await assert.rejects(as(null, "select delete_my_account()"), /permission denied/);
});

test("the database refuses ADHD mode, reading settings, daily checks and parked thoughts", async () => {
  const { save } = await start();
  await assert.rejects(save(ANA, { ...mine, prefs: { adhd: true } }), /health_hints/);
  await assert.rejects(save(ANA, { ...mine, prefs: { letters: "easy" } }), /health_hints/);
  await assert.rejects(save(ANA, { ...mine, thoughts: [] }), /health_hints/);
  await assert.rejects(save(ANA, { ...mine, log: [] }), /health_hints/);
});

test("deleting an account removes that person's row and nobody else's", async () => {
  const { db, as, save } = await start();
  await save(ANA, mine);
  await save(BEN, mine);
  await as(ANA, "select delete_my_account()");
  assert.deepEqual((await db.query("select user_id from progress")).rows, [{ user_id: BEN }]);
  assert.deepEqual((await db.query("select id from auth.users")).rows, [{ id: BEN }]);
});

test("only an admin sees suggested videos or decides about them", async () => {
  const { db, as } = await start();
  await db.exec(`insert into admins values ('${ANA}');
    insert into videos (id, path, lesson, title, channel, seconds, status) values
      ('aaaaaaaaaaa', 'money', 0, 'a', 'a', 60, 'suggested'), ('bbbbbbbbbbb', 'money', 0, 'b', 'b', 60, 'approved');`);
  const ids = async (who) => (await as(who, "select id from videos order by id")).map((v) => v.id[0]).join("");
  assert.deepEqual([await ids(null), await ids(BEN), await ids(ANA)], ["b", "b", "ab"]);
  assert.equal((await as(BEN, "update videos set status = 'rejected' returning id")).length, 0);
  await assert.rejects(as(null, "update videos set status = 'approved'"), /permission denied/);
  await assert.rejects(as(ANA, "update videos set title = 'x'"), /permission denied/);
  await assert.rejects(as(BEN, `insert into admins values ('${BEN}')`), /permission denied/);
  assert.equal((await as(BEN, "select * from admins")).length, 0);
  assert.equal((await as(ANA, "update videos set status = 'approved' where id = 'aaaaaaaaaaa' returning id")).length, 1);
});

test("the daily video search runs once, whoever asks", async () => {
  const { db, as } = await start();
  await assert.rejects(as(BEN, "select claim_finder_run()"), /permission denied/);
  await db.exec("set role service_role");
  const claim = async () => (await db.query("select claim_finder_run() as ok")).rows[0].ok;
  assert.deepEqual([await claim(), await claim()], [true, false]);
});

test("course totals are for admins, hide small numbers and never say who", async () => {
  const { db, as, save } = await start();
  await db.exec(`insert into admins values ('${ANA}');
    insert into videos (id, path, lesson, title, channel, seconds, status) values
      ('aaaaaaaaaaa', 'by-doac', 0, 'a', 'a', 60, 'approved'), ('bbbbbbbbbbb', 'by-doac', 0, 'b', 'b', 60, 'approved'), ('ccccccccccc', 'by-doac', 0, 'c', 'c', 60, 'suggested');`);
  const totals = async () => (await as(ANA, "select course_totals() as t"))[0].t;
  const watch = (seen) => ({ ...mine, seen, notes: { "piano:0": { text: "secret", at: "1" } } });
  await save(BEN, watch(["aaaaaaaaaaa", "bbbbbbbbbbb"]));
  assert.deepEqual(await totals(), { people: 1, courses: [{ path: "by-doac", started: null, finished: null }] });
  for (let i = 0; i < 5; i++) {
    const id = `00000000-0000-0000-0000-0000000000${i}0`;
    await db.exec(`insert into auth.users values ('${id}')`);
    await save(id, watch(i ? ["aaaaaaaaaaa"] : ["aaaaaaaaaaa", "bbbbbbbbbbb"]));
  }
  assert.deepEqual(await totals(), { people: 6, courses: [{ path: "by-doac", started: 6, finished: null }] });
  await assert.rejects(as(BEN, "select course_totals()"), /admins only/);
  await assert.rejects(as(null, "select course_totals()"), /permission denied/);
});

test("a report hides a video until an admin looks, nobody can report many, and admins never see who", async () => {
  const { db, as } = await start();
  const ids = [..."abcdefg"].map((c) => c.repeat(11));
  await db.exec(`insert into admins values ('${ANA}'); insert into videos (id, path, lesson, title, channel, seconds, status) values ${ids.map((id) => `('${id}', 'by-doac', 0, 't', 'c', 60, 'approved')`)};`);
  const seen = async () => (await as(null, "select id from videos")).length;
  const report = (who, id) => as(who, "select report_video($1, 'unsafe')", [id]);
  await assert.rejects(report(null, ids[0]), /permission denied/);
  await report(BEN, ids[0]);
  assert.equal(await seen(), 6);
  assert.deepEqual(await as(ANA, "select * from report_counts()"), [{ video: ids[0], why: "unsafe", n: 1 }]);
  await assert.rejects(as(BEN, "select * from report_counts()"), /admins only/);
  await assert.rejects(as(ANA, "select * from reports"), /permission denied/);
  await as(ANA, "update videos set status = 'approved' where id = $1", [ids[0]]);
  await report(ANA, ids[0]);
  assert.equal(await seen(), 7);
  for (const id of ids.slice(1, 5)) await report(BEN, id);
  await assert.rejects(report(BEN, ids[5]), /too many/);
  assert.equal(await seen(), 3);
});

test("switching a channel off hides its videos, and only an admin can do it", async () => {
  const { db, as } = await start();
  await db.exec(`insert into admins values ('${ANA}'); insert into videos (id, path, lesson, title, channel, seconds, status) values ('aaaaaaaaaaa', 'by-doac', 0, 't', 'c', 60, 'approved');`);
  const seen = async (who) => (await as(who, "select id from videos")).length;
  const off = (who) => as(who, "update channels set active = false where id = 'doac' returning id");
  assert.equal((await off(BEN)).length, 0);
  await assert.rejects(off(null), /permission denied/);
  assert.deepEqual([await seen(null), await seen(BEN)], [1, 1]);
  assert.equal((await off(ANA)).length, 1);
  assert.deepEqual([await seen(null), await seen(BEN), await seen(ANA)], [0, 0, 1]);
});

test("a journal is only for its owner, keeps nothing of a removed entry, and has a limit for pictures", async () => {
  const { db, as } = await start();
  const img = "data:image/jpeg;base64,AAAA";
  const add = (who, n, extra = {}) => as(who, "insert into entries (id, kind, day, body, img, at) values ($1, 'journal', '2026-12-28', $2, $3, now()) returning id", [`00000000-0000-0000-0000-${String(n).padStart(12, "0")}`, extra.body ?? "hi", extra.img ?? null]);
  await assert.rejects(add(null, 1), /permission denied/);
  await add(ANA, 1);
  await db.exec(`insert into admins values ('${BEN}')`);
  assert.equal((await as(BEN, "select * from entries")).length, 0);
  assert.equal((await as(BEN, "update entries set body = 'x' returning id")).length, 0);
  assert.equal((await as(BEN, "delete from entries returning id")).length, 0);
  await assert.rejects(as(ANA, "update entries set gone = true"), /nothing_is_left/);
  await as(ANA, "update entries set gone = true, body = ''");
  await assert.rejects(add(ANA, 2, { img: "https://tracker.example/x.jpg" }), /check constraint/);
  for (let i = 10; i < 70; i++) await add(ANA, i, { img });
  await assert.rejects(add(ANA, 70, { img }), /sixty pictures/);
  const again = "insert into entries (id, kind, day, body, img, at) values ('00000000-0000-0000-0000-000000000010', 'journal', '2026-12-28', 'changed', $1, now()) on conflict (user_id, id) do update set body = excluded.body, img = excluded.img returning body";
  assert.equal((await as(ANA, again, [img]))[0].body, "changed"); // a full account can still change what it has
  await add(ANA, 71);
  await add(BEN, 10, { img });
  await db.exec(`delete from auth.users where id = '${ANA}'`);
  assert.equal((await db.query("select * from entries")).rows.length, 1);
});
