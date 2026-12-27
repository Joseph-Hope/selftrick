import assert from "node:assert/strict";
import { test } from "node:test";
import { paths } from "../src/content/paths.js";
import { greats, topics as subjects } from "../src/content/greats.js";
import { choose, chooseFrom, details, official, playable, seconds, statusFor, wanted, wantedFrom } from "../supabase/functions/find-videos/choose.js";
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
  assert.deepEqual(wantedFrom({ a: 1 }, [...rows(2, "suggested"), ...rows(3, "approved")]), [["a", "long", 3], ["a", "short", 4]]);
  assert.deepEqual(wantedFrom({ a: 1 }, [...rows(6, "suggested"), ...rows(3, "suggested", 900)]), []);
  assert.deepEqual(wantedFrom({ a: 1 }, [...rows(11, "approved"), ...rows(4, "approved", 900)]), [["a", "short", 1]]);
  const long = video("l", { contentDetails: { duration: "PT1H30M" } });
  assert.deepEqual(chooseFrom({}, "long", [long, video("x", { contentDetails: { duration: "PT50S" } })], new Set(), 5).map((v) => v.id), ["l"]);
  assert.deepEqual(chooseFrom({}, "short", [long], new Set(), 5), []);
});

test("health, food, law and scenes always wait, and so do sensitive titles from anyone", () => {
  const t = (title) => ({ snippet: { title } });
  for (const [id, g] of Object.entries(greats)) {
    const waits = ["Fitness", "Food and meals", "Law and law firms", "Scenes from films and TV"].includes(g.topic);
    if (people[id].anyone) assert.ok(!people[id].auto, id);
    else assert.ok(people[id].name && (people[id].ids ?? people[id].handles).length, id);
    assert.equal(statusFor(people[id], t("How to begin")), waits ? "suggested" : "approved", id);
  }
  assert.equal(statusFor(people.vinh, t("Three speaking skills to practise")), "approved");
  for (const title of ["Trump and the election", "How to beat anxiety", "Bitcoin now", "SAVING MONEY WILL RUIN YOUR LIFE...", "Lose 10 kg with fasting"]) assert.equal(statusFor(people.doac, t(title)), "suggested", title);
});

test("upright videos are recognised", () => {
  const shape = (w, h) => details({ ...video("x"), player: { embedHtml: `<iframe width="${w}" height="${h}" src="x"></iframe>` } }).tall;
  assert.deepEqual([shape(360, 640), shape(640, 360), details(video("x")).tall], [true, false, false]);
});
