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
    create role anon; create role authenticated;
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
