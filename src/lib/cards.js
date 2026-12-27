// The rules for flash cards: which come today, and when each one comes back.
import { decks } from "../content/cards.js";
import { addDays, levelOf } from "./engine.js";

const GAPS = [1, 3, 7, 16, 35]; // days until a known card comes back
export const ROUND = 10; // cards in one round

/** Every card as { id, deck, q, a, lesson }. The person's own cards are in the deck "mine". */
export function allCards(s) {
  const ready = Object.entries(decks).flatMap(([deck, d]) => d.cards.map(([q, a, lesson], i) => ({ id: `${deck}:${i}`, deck, q, a, lesson })));
  const mine = Object.entries(s.mine).filter(([, c]) => c.q).map(([id, c]) => ({ id: `mine:${id}`, deck: "mine", q: c.q, a: c.a }));
  return [...mine, ...ready];
}

/** Cards that belong to a person's day: their own, those they have met before, and those of lessons they finished. */
const joined = (s, c) => c.deck === "mine" || s.cards[c.id] || (c.lesson !== undefined && c.lesson < levelOf(s, c.deck));
const isDue = (s, c, today) => !s.cards[c.id] || s.cards[c.id].due <= today;

/** One round: cards that are due, the ones the person knows least first. With a deck, any card of it that is new or due. */
export function round(s, today, deck) {
  return allCards(s)
    .filter((c) => (deck ? c.deck === deck : joined(s, c)) && isDue(s, c, today))
    .map((c, i) => [s.cards[c.id]?.gap ?? 0, i, c])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .slice(0, ROUND)
    .map((x) => x[2]);
}
export const dueCount = (s, today) => allCards(s).filter((c) => joined(s, c) && isDue(s, c, today)).length;

/** A card the person knew waits longer each time. One they did not know comes back tomorrow. */
export function answer(s, id, knew, today) {
  const before = s.cards[id];
  const gap = knew ? Math.min((before?.gap ?? -1) + 1, GAPS.length - 1) : -1;
  return { ...s, cards: { ...s.cards, [id]: { gap, due: addDays(today, knew ? GAPS[gap] : 1), at: new Date().toISOString() } } };
}
