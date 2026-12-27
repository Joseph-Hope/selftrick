// Plain rules for which videos may be suggested. No AI: a person makes the final choice.
export const PER_LESSON = 3;
// For one person: how many may wait at one time, and how many approved videos are enough for a course that can be finished.
const COURSE = { short: { waiting: 6, enough: 12 }, long: { waiting: 3, enough: 4 } };
/** YouTube calls a video short when it is under 4 minutes. */
export const formOf = (seconds) => (seconds < 240 ? "short" : "long");
const MIN = 15;
const MAX = 15 * 60; // for a video inside a lesson
const LONGEST = 3 * 3600;
const PLACES = ["KE", "KR"];
// Titles that promise money or miracles are not worth a person's time to review.
const HYPE = /guarante|get rich|100x|1000x|\bsignals?\b|forex|passive income|quit your job|make \$|\$\d[\d,]*\s*(a|per)\s*(day|week|month)|instantly|\bcures?\b/i;

// From people who also sell things: skip the adverts.
const ADVERT = /webinar|\bjoin (me|us|my)\b|sign up|invest with|my fund|cardone capital|tickets?\b|giveaway|free training/i;

// Subjects an admin should look at first, even from a person whose videos go in by themselves.
const SENSITIVE = /trump|biden|musk|election|politic|\btax(es|ed)?\b|undertaxed|israel|gaza|russia|ukrain|\bwar\b|abortion|religio|\bsex|porn|suicid|crypto|bitcoin|stocks? to buy|\b(lose|losing|lost) (weight|fat|\d+)|fasting|\bdiets?\b|calori|hormon|testosterone|cancer|disease|adhd|autis|depress|anxiety|trauma|addict|drugs?\b|ozempic|alcohol|murder|\bkill|saving money will|debt/i;

export function seconds(iso) {
  const [, d = 0, h = 0, m = 0, s = 0] = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(iso ?? "") ?? [];
  return Number(d) * 86400 + Number(h) * 3600 + Number(m) * 60 + Number(s);
}

/** Can this video still be shown in the app? `v` is one item from YouTube's videos.list. */
export function playable(v) {
  const region = v.contentDetails?.regionRestriction;
  return (
    v.status?.embeddable === true &&
    v.status.privacyStatus === "public" &&
    v.status.madeForKids !== true && // these need tracking to be switched off
    v.contentDetails.contentRating?.ytRating !== "ytAgeRestricted" &&
    !PLACES.some((p) => region?.blocked?.includes(p) || (region?.allowed && !region.allowed.includes(p)))
  );
}

/** Is the picture higher than it is wide? YouTube gives the shape only in the size of its player. */
function tall(v) {
  const size = (side) => Number(new RegExp(`${side}="(\\d+)"`).exec(v.player?.embedHtml ?? "")?.[1] ?? 0);
  return size("height") > size("width");
}

export const details = (v) => ({ id: v.id, title: v.snippet.title.slice(0, 200), channel: v.snippet.channelTitle.slice(0, 100), seconds: seconds(v.contentDetails.duration), tall: tall(v) });

function suits(v, max = MAX, views = 2000) {
  const s = seconds(v.contentDetails?.duration);
  return playable(v) && s >= MIN && s <= max && !HYPE.test(v.snippet.title) && Number(v.statistics?.viewCount ?? 0) >= views;
}

/** The first few good videos, in YouTube's own order, that nobody has seen yet and that come from different channels. */
export function choose(items, known, room) {
  const channels = new Set();
  return items
    .filter((v) => {
      const ok = !known.has(v.id) && suits(v) && !channels.has(v.snippet.channelId);
      if (ok) channels.add(v.snippet.channelId);
      return ok;
    })
    .slice(0, room);
}

/** Good videos of one length from one person's own channel, in YouTube's order. */
export function chooseFrom(person, form, items, known, room) {
  return items
    .filter((v) => !known.has(v.id) && suits(v, LONGEST, person.views) && formOf(seconds(v.contentDetails.duration)) === form && !ADVERT.test(v.snippet.title) && (!person.title || person.title.test(v.snippet.title)))
    .slice(0, room);
}

/** Does it go into the app by itself, or wait for an admin? */
export const statusFor = (person, v) => (person.auto && !SENSITIVE.test(v.snippet.title) ? "approved" : "suggested");

/** Is this really the person's channel? `c` is one item from YouTube's channels.list. */
export const official = (person, c) => person.name.test(c?.snippet?.title ?? "") && Number(c.statistics?.subscriberCount ?? 0) >= (person.min ?? 100000);

/** Courses with room for more, as [id, form, how many]. The emptiest come first, because one day may not be enough for all. */
export function wantedFrom(people, rows) {
  return Object.keys(people)
    .flatMap((id) =>
      Object.entries(COURSE).map(([form, { waiting, enough }]) => {
        const mine = rows.filter((r) => r.path === `by-${id}` && formOf(r.seconds) === form);
        const n = (status) => mine.filter((r) => r.status === status).length;
        return { id, form, has: n("approved") + n("suggested"), room: Math.min(waiting - n("suggested"), enough - n("approved")) };
      }),
    )
    .filter((x) => x.room > 0)
    .sort((a, b) => a.has - b.has)
    .map((x) => [x.id, x.form, x.room]);
}

/** Lessons with no approved video and fewer than three waiting, as [key, how many more are wanted]. */
export function wanted(topics, rows) {
  return Object.keys(topics).flatMap((key) => {
    const mine = rows.filter((r) => `${r.path}:${r.lesson}` === key);
    if (mine.some((r) => r.status === "approved")) return [];
    const room = PER_LESSON - mine.filter((r) => r.status === "suggested").length;
    return room > 0 ? [[key, room]] : [];
  });
}
