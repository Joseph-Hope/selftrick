// Plain rules for which videos may be suggested. No AI: a person makes the final choice.
export const PER_LESSON = 3;
const MIN = 45;
const MAX = 15 * 60;
const PLACES = ["KE", "KR"];
// Titles that promise money or miracles are not worth a person's time to review.
const HYPE = /guarante|get rich|100x|1000x|\bsignals?\b|forex|passive income|quit your job|make \$|\$\d[\d,]*\s*(a|per)\s*(day|week|month)|instantly|cure/i;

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

export const details = (v) => ({ id: v.id, title: v.snippet.title.slice(0, 200), channel: v.snippet.channelTitle.slice(0, 100), seconds: seconds(v.contentDetails.duration) });

/** The first few good videos, in YouTube's own order, that nobody has seen yet and that come from different channels. */
export function choose(items, known, room) {
  const channels = new Set();
  return items
    .filter((v) => {
      const s = seconds(v.contentDetails?.duration);
      const ok = !known.has(v.id) && playable(v) && s >= MIN && s <= MAX && !HYPE.test(v.snippet.title) && Number(v.statistics?.viewCount ?? 0) >= 2000 && !channels.has(v.snippet.channelId);
      if (ok) channels.add(v.snippet.channelId);
      return ok;
    })
    .slice(0, room);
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
