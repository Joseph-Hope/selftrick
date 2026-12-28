import { useRef, useState } from "react";
import { names, sides } from "../lib/chess.js";

const base = "M11 39h23v-4H11z";
const pieces = {
  p: `${base}M15 35c0-7 4-9 5-13h5c1 4 5 6 5 13zM22.500 9a6 6 0 1 0 0 12 6 6 0 0 0 0-12z`,
  r: `${base}M14 35l2-16h13l2 16zM12 8v11h21V8h-5v4h-3V8h-5v4h-3V8z`,
  n: `${base}M14 35c0-8 7-10 7-15-3 3-6 4-9 4l-2-4c3-3 4-9 9-11l1-4 4 4c8 2 10 14 8 26z`,
  b: `${base}M15 35c0-4 3-5 3-8h9c0 3 3 4 3 8zM22.500 9c-6 5-8 9-8 12 0 4 3 6 8 6s8-2 8-6c0-3-2-7-8-12zM22.500 4a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z`,
  q: `${base}M13 35L8 15l7 8 1-13 6.500 12L29 10l1 13 7-8-5 20zM22.500 5a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z`,
  k: `${base}M14 35c-9-9-6-16 1-16 4 0 6 2 7.500 5 1.500-3 3.500-5 7.500-5 7 0 10 7 1 16zM21 4v4h-4v3h4v7h3v-7h4V8h-4V4z`,
};
export const Piece = ({ type, color, className }) => (
  <svg viewBox="4 2.5 37 38.5" aria-hidden="true" className={className}>
    <path d={pieces[type]} fill={color === "w" ? "#fff" : "#1a0d1f"} stroke={color === "w" ? "#1a0d1f" : "#fff"} strokeWidth="1.6" strokeLinejoin="round" />
  </svg>
);

const squares = Array.from({ length: 64 }, (_, i) => "abcdefgh"[i % 8] + (8 - Math.floor(i / 8)));

/** The board. Tap a piece, then the square it goes to. Arrow keys move between squares. */
export default function ChessBoard({ game, last = [], locked, onMove }) {
  const [from, setFrom] = useState(null);
  const [at, setAt] = useState(52);
  const [turn, setTurn] = useState(null); // a pawn at the end waits for the choice of its new piece
  const refs = useRef([]);
  const mine = from && game.get(from);
  const can = mine?.color === game.turn() && !locked ? game.moves({ square: from, verbose: true }) : [];
  const go = (move) => {
    setFrom(null);
    setTurn(null);
    onMove(move);
  };
  const tap = (sq) => {
    setTurn(null);
    if (locked) return;
    const to = can.filter((m) => m.to === sq);
    if (to.length > 1) return setTurn({ from, to: sq });
    if (to.length) return go({ from, to: sq });
    setFrom(sq !== from && game.get(sq)?.color === game.turn() ? sq : null);
  };
  const key = (e, i) => {
    const step = { ArrowLeft: i % 8 ? -1 : 0, ArrowRight: i % 8 < 7 ? 1 : 0, ArrowUp: i > 7 ? -8 : 0, ArrowDown: i < 56 ? 8 : 0 }[e.key];
    if (e.key === "Escape") setFrom(null);
    if (step === undefined) return;
    e.preventDefault();
    refs.current[i + step].focus();
  };
  return (
    <div className="flex flex-col gap-3">
      <div role="group" aria-label="Chess board. Use the arrow keys to move between squares." className="chess grid aspect-square w-full max-w-[34rem] grid-cols-8 grid-rows-8 overflow-hidden rounded-xl">
        {squares.map((sq, i) => {
          const p = game.get(sq);
          const target = can.some((m) => m.to === sq);
          return (
            <button
              key={sq}
              ref={(el) => (refs.current[i] = el)}
              type="button"
              tabIndex={i === at ? 0 : -1}
              onFocus={() => setAt(i)}
              onKeyDown={(e) => key(e, i)}
              onClick={() => tap(sq)}
              aria-pressed={sq === from || undefined}
              aria-label={`${sq}${p ? `, ${sides[p.color]} ${names[p.type]}` : ""}${target ? (p ? ", you can take it" : ", you can move here") : ""}`}
              data-dark={(i + Math.floor(i / 8)) % 2 === 1 || undefined}
              data-last={last.includes(sq) || undefined}
              data-from={sq === from || undefined}
              data-target={target ? (p ? "take" : "move") : undefined}
            >
              {p && <Piece {...p} className="size-full" />}
            </button>
          );
        })}
      </div>
      {turn && (
        <div role="group" aria-label="Your pawn is at the end. What should it become?" className="flex flex-wrap gap-2">
          {["q", "r", "b", "n"].map((t) => (
            <button key={t} type="button" className="chip" autoFocus={t === "q"} onClick={() => go({ ...turn, promotion: t })}>Make it a {names[t]}</button>
          ))}
        </div>
      )}
    </div>
  );
}
