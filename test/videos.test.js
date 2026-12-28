import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { paths } from "../src/content/paths.js";
import { greats, topics as subjects } from "../src/content/greats.js";
import { choose, chooseFrom, details, official, playable, seconds, wanted, wantedFrom } from "../supabase/functions/find-videos/choose.js";
import { people } from "../supabase/functions/find-videos/people.js";
import { topics } from "../supabase/functions/find-videos/topics.js";

const video = (id, x = {}) => ({
  id,
  snippet: { title: "How to save", channelTitle: id, channelId: id, ...x.snippet },
  contentDetails: { duration: "PT4M", ...x.contentDetails },
  status: { embeddable: true, privacyStatus: "public", madeForKids: false, ...x.status },
  statistics: { viewCount: "50000", ...x.statistics },
});

test("every search belongs to a lesson that exists", () => {
  for (const key of Object.keys(topics)) {
    const [path, n] = key.split(":");
    assert.ok(paths[path]?.lessons[n], key);
  }
});

test("video lengths are read correctly", () => {
  assert.deepEqual(["PT45S", "PT4M", "PT1H2M3S", "P1DT1S", "nonsense", undefined].map(seconds), [45, 240, 3723, 86401, 0, 0]);
});

test("only suitable videos are suggested", () => {
  const no = [
    video("long", { contentDetails: { duration: "PT40M" } }),
    video("live", { contentDetails: { duration: "P0D" } }),
    video("hype", { snippet: { title: "Get RICH with forex signals" } }),
    video("day", { snippet: { title: "I earn $500 a day" } }),
    video("few", { statistics: { viewCount: "12" } }),
    video("kids", { status: { madeForKids: true } }),
    video("locked", { status: { embeddable: false } }),
    video("adult", { contentDetails: { contentRating: { ytRating: "ytAgeRestricted" } } }),
    video("blocked", { contentDetails: { regionRestriction: { blocked: ["KE"] } } }),
    video("elsewhere", { contentDetails: { regionRestriction: { allowed: ["US"] } } }),
    video("seen"),
  ];
  assert.deepEqual(choose([...no, video("good")], new Set(["seen"]), 3).map((v) => v.id), ["good"]);
  assert.ok(playable(video("x")));
});

test("suggestions come from different channels, and never more than there is room for", () => {
  const same = { snippet: { channelId: "one" } };
  assert.deepEqual(choose([video("a", same), video("b", same), video("c"), video("d")], new Set(), 2).map((v) => v.id), ["a", "c"]);
});

test("a lesson is searched only until it has a video", () => {
  const t = { "money:0": "a", "money:1": "b", "money:2": "c" };
  const row = (lesson, status) => ({ path: "money", lesson, status });
  assert.deepEqual(wanted(t, [row(0, "approved"), row(1, "suggested"), row(1, "rejected")]), [["money:1", 2], ["money:2", 3]]);
});

test("every person the search knows has a page, and every page has a search", () => {
  assert.deepEqual(Object.keys(people).sort(), Object.keys(greats).sort());
  for (const g of Object.values(greats)) assert.ok(subjects[g.topic], g.name);
});

test("only the person's own large channel is used", () => {
  const channel = (title, subscriberCount) => ({ snippet: { title }, statistics: { subscriberCount } });
  assert.ok(official(people.hormozi, channel("Alex Hormozi", "3000000")));
  assert.ok(!official(people.hormozi, channel("Alex Hormozi", "900")));
  assert.ok(official(people.centonomy, channel("Centonomy", "72000")));
  assert.ok(!official(people.hormozi, channel("Money Clips", "3000000")));
  assert.ok(!official(people.hormozi, undefined));
});

test("short videos from one person skip adverts, and Buffett's must be about Buffett", () => {
  const t = (id, title) => video(id, { snippet: { title, channelId: "same" }, contentDetails: { duration: "PT30S" } });
  assert.deepEqual(chooseFrom(people.cardone, "short", [t("a", "Join me at my webinar"), t("b", "How to follow up"), t("c", "Ask for the sale"), t("d", "Listen")], new Set(["d"]), 5).map((v) => v.id), ["b", "c"]);
  assert.deepEqual(chooseFrom(people.buffett, "short", [t("a", "Markets today"), t("b", "Warren Buffett on patience")], new Set(), 5).map((v) => v.id), ["b"]);
});

test("each course gets short and long videos until there are enough, the emptiest first", () => {
  const rows = (n, status, seconds = 60) => Array.from({ length: n }, () => ({ path: "by-a", lesson: 0, status, seconds }));
  assert.deepEqual(wantedFrom(["a"], [...rows(9, "approved"), ...rows(2, "rejected")]), [["a", "long", 3], ["a", "short", 3]]);
  assert.deepEqual(wantedFrom(["a"], [...rows(12, "approved"), ...rows(4, "approved", 900)]), []);
  const long = video("l", { contentDetails: { duration: "PT1H30M" } });
  assert.deepEqual(chooseFrom({}, "long", [long, video("x", { contentDetails: { duration: "PT50S" } })], new Set(), 5).map((v) => v.id), ["l"]);
  assert.deepEqual(chooseFrom({}, "short", [long], new Set(), 5), []);
});

test("risky titles are left out, and ordinary words that look like them are not", () => {
  const pass = (title) => chooseFrom(people.doac, "long", [video("a", { snippet: { title } })], new Set(), 5).length === 1;
  for (const title of ["Trump and the election", "How to beat anxiety", "Bitcoin now", "SAVING MONEY WILL RUIN YOUR LIFE...", "Lose 10 kg with fasting", "Quitting your 9-5 in 9 months", "Go from $10,000 to $1M in just 3 years", "Grew Her Firm to $1Million  in 1 year", "Our Program is Now Available", "Silent Vlog", "A business idea #ad", "NEW CHALLENGE | THE BODY COACH APP"]) assert.ok(!pass(title), title);
  for (const title of ["Three speaking skills to practise", "How to feel secure", "A warm welcome", "Build a business for $0 in 2026", "Workout 1 | The Body Coach App Taster Sessions", "How to write ads"]) assert.ok(pass(title), title);
});

test("every channel has an address, a name to check and a place in the database", () => {
  const sql = readFileSync(new URL("../supabase/migrations/20261229000000_channels_and_reports.sql", import.meta.url), "utf8");
  for (const [id, p] of Object.entries(people)) {
    assert.ok(p.name && (p.ids ?? p.handles).length, id);
    assert.ok(sql.includes(`('${id}', `), id);
  }
});

test("upright videos are recognised", () => {
  const shape = (w, h) => details({ ...video("x"), player: { embedHtml: `<iframe width="${w}" height="${h}" src="x"></iframe>` } }).tall;
  assert.deepEqual([shape(360, 640), shape(640, 360), details(video("x")).tall], [true, false, false]);
});
