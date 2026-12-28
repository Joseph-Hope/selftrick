// The rules of the small mind games, and what is kept of them.
export const shapes = ["star", "circle", "square", "triangle", "heart", "moon", "cross", "drop"];

export function shuffle(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const dealPairs = (random) => shuffle([...shapes, ...shapes], random);

const pick = (list, random) => list[Math.floor(random() * list.length)];
const kinds = [
  (r) => { const p = pick([10, 20, 25, 50, 75], r); const n = pick([40, 80, 120, 200, 360, 500], r); return [`What is ${p}% of ${n}?`, (n * p) / 100]; },
  (r) => { const a = pick([200, 350, 500, 800, 1000], r); const b = pick([45, 85, 120, 135, 175], r); return [`You have ${a} and spend ${b}. How much is left?`, a - b]; },
  (r) => { const a = pick([15, 20, 35, 40, 60], r); const w = pick([4, 6, 8, 12], r); return [`You save ${a} a week for ${w} weeks. How much is that?`, a * w]; },
  (r) => { const a = pick([60, 80, 120, 200], r); const p = pick([10, 25, 50], r); return [`It costs ${a}, and today it is ${p}% cheaper. What do you pay?`, a - (a * p) / 100]; },
  (r) => { const c = pick([30, 45, 70], r); const m = pick([10, 15, 25], r); return [`You make something for ${c} and sell it for ${c + m}. What do you earn on 4 of them?`, m * 4]; },
];
/** Eight sums as { ask, is }, with no sum twice. */
export function dealSums(random = Math.random) {
  const out = [];
  while (out.length < 8) {
    const [ask, is] = kinds[out.length % kinds.length](random);
    if (!out.some((x) => x.ask === ask)) out.push({ ask, is });
  }
  return shuffle(out, random);
}
/** Reads what a person typed: "1,000", "1 000" and "45.0" are fine. */
export const readNumber = (text) => (/^[\d\s,]+(\.\d+)?$/.test(text.trim()) ? Number(text.replace(/[\s,]/g, "")) : NaN);

export const noGames = { puzzles: [], won: 0, pairs: null, order: 0, sums: 0 };
/** Keeps the best of two results. In pairs, fewer turns are better. */
export const best = (a, b) => ({
  puzzles: [...new Set([...a.puzzles, ...b.puzzles])],
  won: Math.max(a.won, b.won),
  pairs: a.pairs && b.pairs ? Math.min(a.pairs, b.pairs) : (a.pairs ?? b.pairs),
  order: Math.max(a.order, b.order),
  sums: Math.max(a.sums, b.sums),
});
export const record = (s, result) => ({ ...s, games: best(s.games, { ...noGames, ...result }) });
