// Help for the chess pages. The rules of chess come from chess.js and the computer player from js-chess-engine.
export const names = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };
export const sides = { w: "white", b: "black" };

/** True if this move reaches the goal of a puzzle in `n` moves, whatever the other side answers. */
export function solves(game, move, n, want) {
  const made = game.move(move);
  const there = want === "mate" ? game.isCheckmate() : made.captured === want;
  const right = there || (n > 1 && !game.isGameOver() && game.moves().every((reply) => {
    game.move(reply);
    const can = game.moves().some((next) => solves(game, next, n - 1, want));
    game.undo();
    return can;
  }));
  game.undo();
  return right;
}

/** How a game ended, or null while it goes on. */
export function ending(game) {
  if (game.isCheckmate()) return { won: game.turn() === "b", text: game.turn() === "b" ? "Checkmate. You won." : "Checkmate. The computer won this one." };
  if (game.isStalemate()) return { text: "A draw. There is no move left, and the king is not in check." };
  if (game.isThreefoldRepetition()) return { text: "A draw. The same position came back three times." };
  if (game.isInsufficientMaterial()) return { text: "A draw. Nobody has enough pieces left to win." };
  if (game.isDraw()) return { text: "A draw. Nothing was taken for fifty moves." };
  return null;
}
