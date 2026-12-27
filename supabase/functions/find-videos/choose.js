// Plain rules for which videos may be suggested. No AI: a person makes the final choice.
export const PER_LESSON = 3;
export const PER_PERSON = 6; // waiting at one time
const ENOUGH = 20; // approved videos of one person
const MIN = 15;
const MAX = 15 * 60;
const PLACES = ["KE", "KR"];
// Titles that promise money or miracles are not worth a person's time to review.
const HYPE = /guarante|get rich|100x|1000x|\bsignals?\b|forex|passive income|quit your job|make \$|\$\d[\d,]*\s*(a|per)\s*(day|week|month)|instantly|cure/i;

// From people who also sell things: skip the adverts.
const ADVERT = /webinar|\bjoin (me|us|my)\b|sign up|invest with|my fund|cardone capital|tickets?\b|giveaway|free training/i;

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

function suits(v) {
  const s = seconds(v.contentDetails?.duration);
  return playable(v) && s >= MIN && s <= MAX && !HYPE.test(v.snippet.title) && Number(v.statistics?.viewCount ?? 0) >= 2000;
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

/** Good short videos from one person's own channel, in YouTube's order. */
export function chooseFrom(person, items, known, room) {
  return items
    .filter((v) => !known.has(v.id) && suits(v) && !ADVERT.test(v.snippet.title) && (!person.title || person.title.test(v.snippet.title)))
    .slice(0, room);
}

/** Is this really the person's channel? `c` is one item from YouTube's channels.list. */
export const official = (person, c) => person.name.test(c?.snippet?.title ?? "") && Number(c.statistics?.subscriberCount ?? 0) >= (person.min ?? 100000);

/** People with room for more suggestions, as [id, how many]. */
export function wantedFrom(people, rows) {
  return Object.keys(people).flatMap((id) => {
    const mine = rows.filter((r) => r.path === `by-${id}`);
    const room = PER_PERSON - mine.filter((r) => r.status === "suggested").length;
    return room > 0 && mine.filter((r) => r.status === "approved").length < ENOUGH ? [[id, room]] : [];
  });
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
