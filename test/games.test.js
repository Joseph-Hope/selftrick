import assert from "node:assert/strict";
import { test } from "node:test";
import { Chess } from "chess.js";
import engine from "js-chess-engine";
import { puzzles } from "../src/content/puzzles.js";
import { ending, solves } from "../src/lib/chess.js";
import { defaults } from "../src/lib/engine.js";
import { best, dealPairs, dealSums, noGames, readNumber } from "../src/lib/games.js";
import { fromCloud, merge, toCloud } from "../src/lib/sync.js";

test("every chess puzzle can be solved in the number of moves it says, and not sooner", () => {
  for (const p of puzzles) {
    const can = (n) => { const g = new Chess(p.fen); return g.moves().filter((m) => solves(g, m, n, p.want)); };
    const right = can(p.moves);
    assert.ok(right.length >= 1 && right.length <= 2, `${p.id}: ${right}`);
    if (p.moves > 1) assert.equal(can(p.moves - 1).length, 0, p.id);
  }
  assert.equal(new Set(puzzles.map((p) => p.id)).size, puzzles.length);
});

test("the computer player makes allowed moves, also when it has to castle, promote or get out of check", () => {
  for (const fen of ["r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R b KQkq - 0 8", "6k1/8/8/8/8/8/p5PP/6K1 b - - 0 1", "4k3/8/8/8/8/8/4R3/4K3 b - - 0 1", "rnbqkbnr/ppp1pppp/8/8/3pP3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 2"])
    for (const level of [0, 1, 2]) {
      const [[from, to]] = Object.entries(engine.aiMove(fen, level));
      assert.ok(new Chess(fen).move({ from: from.toLowerCase(), to: to.toLowerCase(), promotion: "q" }));
    }
});

test("the end of a chess game is told rightly", () => {
  assert.equal(ending(new Chess()), null);
  assert.equal(ending(new Chess("3R2k1/5ppp/8/8/8/8/8/6K1 b - - 0 1")).won, true);
  assert.equal(ending(new Chess("7k/5Q2/6K1/8/8/8/8/8 b - - 0 1")).won, undefined);
  assert.match(ending(new Chess("7k/8/6K1/8/8/8/8/8 b - - 0 1")).text, /enough pieces/);
});

test("the small games deal fairly", () => {
  const cards = dealPairs();
  assert.equal(cards.length, 16);
  for (const c of cards) assert.equal(cards.filter((x) => x === c).length, 2);
  for (let i = 0; i < 200; i++) {
    const sums = dealSums();
    assert.equal(new Set(sums.map((x) => x.ask)).size, 8);
    for (const x of sums) assert.ok(Number.isInteger(x.is) && x.is > 0, x.ask);
  }
  assert.equal(readNumber(" 1,000 "), 1000);
  assert.ok(Number.isNaN(readNumber("")) && Number.isNaN(readNumber("ten")));
});

test("the best results from two devices are kept, and the chess game going on stays on the device", () => {
  const a = { ...noGames, puzzles: ["fork"], pairs: 14, order: 5 };
  const b = { ...noGames, puzzles: ["fork", "f7"], pairs: 12, sums: 7 };
  assert.deepEqual(best(a, b), { puzzles: ["fork", "f7"], won: 0, pairs: 12, order: 5, sums: 7 });
  assert.deepEqual(best(noGames, a), a);
  const local = { ...defaults, started: true, games: a, chess: { level: 1, moves: ["e4"] } };
  const cloud = toCloud({ ...local, games: b });
  assert.equal(cloud.chess, undefined);
  assert.equal(merge(local, cloud, "2026-12-28").games.pairs, 12);
  delete cloud.games; // saved before there were games
  assert.deepEqual(fromCloud(cloud, local).games, a);
});
