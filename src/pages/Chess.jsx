import { Chess as Game } from "chess.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import ChessBoard from "../components/ChessBoard.jsx";
import { Choice, Heading, Page, RowLink, Split } from "../components/ui.jsx";
import { puzzles } from "../content/puzzles.js";
import { ending, names, solves } from "../lib/chess.js";
import { record } from "../lib/games.js";
import { useStore } from "../lib/store.jsx";

const play = (moves, fen) => {
  const game = new Game(fen);
  for (const m of moves) game.move(m);
  return game;
};
const lastOf = (game) => {
  const m = game.history({ verbose: true }).at(-1);
  return m ? [m.from, m.to] : [];
};
const told = (m) => `${names[m.piece]} to ${m.to}${m.captured ? `, takes your ${names[m.captured]}` : ""}`;

export default function Chess() {
  const { id } = useParams();
  if (!id) return <Hall />;
  if (id === "play") return <Match />;
  const at = puzzles.findIndex((p) => p.id === id);
  return at < 0 ? <Navigate to="/games/chess" replace /> : <Puzzle key={id} at={at} />;
}

function Hall() {
  const { s } = useStore();
  const next = puzzles.find((p) => !s.games.puzzles.includes(p.id)) ?? puzzles[0];
  return (
    <Page title="Chess">
      <Heading sub="Chess rewards looking before you move. There is no clock here, so take the time you need.">Chess</Heading>
      <div className="flex flex-wrap gap-2.5">
        <Link to="/games/chess/play" className="btn flex-1 sm:flex-none sm:px-10">{s.chess.moves.length ? "Go on with my game" : "Play the computer"}</Link>
        <Link to={`/games/chess/${next.id}`} className="btn line flex-1 sm:flex-none sm:px-10">Solve a puzzle</Link>
      </div>
      <section>
        <h2>Puzzles, {s.games.puzzles.length} of {puzzles.length} solved</h2>
        <div className="rows mt-2">
          {puzzles.map((p) => (
            <RowLink key={p.id} to={`/games/chess/${p.id}`} title={p.name} text={`${goal(p)}${s.games.puzzles.includes(p.id) ? ". Solved" : ""}`} />
          ))}
        </div>
      </section>
      <Rules />
    </Page>
  );
}

const Rules = () => (
  <details className="glass card max-w-2xl">
    <summary className="cursor-pointer font-bold">How the pieces move</summary>
    <ul className="mt-3 flex flex-col gap-2">
      <li><b>Pawn:</b> one step forward, or two from its first place. It takes diagonally. At the far end it becomes another piece.</li>
      <li><b>Knight:</b> two squares one way and one to the side. It can jump.</li>
      <li><b>Bishop:</b> any distance, diagonally.</li>
      <li><b>Rook:</b> any distance, straight.</li>
      <li><b>Queen:</b> any distance, straight or diagonally.</li>
      <li><b>King:</b> one step in any direction.</li>
      <li><b>Checkmate:</b> the king is attacked and cannot get away. That wins the game.</li>
    </ul>
  </details>
);

const goal = (p) => (p.want === "mate" ? `Checkmate in ${p.moves === 1 ? "one move" : "two moves"}` : `Win the ${names[p.want]}${p.moves === 1 ? "" : " in two moves"}`);

function Puzzle({ at }) {
  const { set } = useStore();
  const p = puzzles[at];
  const [moves, setMoves] = useState([]);
  const [hint, setHint] = useState(false);
  const [say, setSay] = useState("");
  const [done, setDone] = useState(false);
  const game = useMemo(() => play(moves, p.fen), [moves, p]);
  const mine = Math.ceil(moves.length / 2);
  const onMove = (m) => {
    if (!solves(play(moves, p.fen), m, p.moves - mine, p.want)) return setSay("Not this one. The piece is back in its place, so try another idea.");
    const next = play(moves, p.fen);
    const made = next.move(m);
    if (p.want === "mate" ? next.isCheckmate() : made.captured === p.want) {
      setMoves([...moves, made.san]);
      setDone(true);
      setSay("Solved.");
      return set((x) => record(x, { puzzles: [p.id] }));
    }
    const reply = next.move(next.moves()[0]);
    setMoves([...moves, made.san, reply.san]);
    setSay(`Good. Black answers: ${told(reply)}. Now finish it.`);
  };
  const next = puzzles[at + 1];
  return (
    <Page title={p.name}>
      <Heading sub={`You are white. ${goal(p)}.`}>{p.name}</Heading>
      <Split>
        <ChessBoard game={game} last={lastOf(game)} locked={done} onMove={onMove} />
        <div className="flex flex-col gap-4">
          <p role="status" className="min-h-6 text-[1.125rem] font-bold">{say}</p>
          {done ? (
            <>
              <p className="glass card">{p.idea}</p>
              {next && <Link to={`/games/chess/${next.id}`} className="btn">Next puzzle</Link>}
            </>
          ) : hint ? (
            <p className="glass card" role="status">{p.hint}</p>
          ) : (
            <button type="button" className="btn line" onClick={() => setHint(true)}>Give me a hint</button>
          )}
          <Link to="/games/chess" className="link self-start">All puzzles</Link>
        </div>
      </Split>
    </Page>
  );
}

function Match() {
  const { s, set } = useStore();
  const { moves, level } = s.chess;
  const game = useMemo(() => {
    try {
      return play(moves);
    } catch {
      return new Game(); // the saved game could not be read
    }
  }, [moves]);
  const end = ending(game);
  const thinking = !end && game.turn() === "b";
  const [sure, setSure] = useState(false);
  const [broken, setBroken] = useState(false);
  const worker = useRef(null);
  const put = (chess) => set((x) => ({ ...x, chess: { ...x.chess, ...chess } }));

  useEffect(() => {
    worker.current = new Worker(new URL("../lib/opponent.js", import.meta.url), { type: "module" });
    return () => worker.current.terminate();
  }, []);
  useEffect(() => {
    if (!thinking) return;
    const id = moves.join(" ");
    const w = worker.current;
    const answer = ({ data }) => {
      if (data.id !== id) return; // the person took a move back meanwhile
      const next = play(moves);
      try {
        next.move(data);
      } catch {
        next.move(next.moves()[0]); // never leave the person waiting because of a move that is not allowed
      }
      setTimeout(() => put({ moves: next.history() }), 350);
    };
    const fail = () => setBroken(true);
    w.addEventListener("message", answer);
    w.addEventListener("error", fail);
    w.postMessage({ id, fen: game.fen(), level });
    return () => {
      w.removeEventListener("message", answer);
      w.removeEventListener("error", fail);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [thinking, moves]);

  const onMove = (m) => {
    setSure(false);
    const next = play(moves);
    next.move(m);
    set((x) => {
      const y = { ...x, chess: { ...x.chess, moves: next.history() } };
      return next.isCheckmate() ? record(y, { won: x.games.won + 1 }) : y;
    });
  };
  const last = game.history({ verbose: true }).at(-1);
  const says = broken ? "The computer player did not start. Open this page again." : end ? end.text : thinking ? "The computer is thinking." : `${last ? `Black played ${told(last)}. ` : ""}${game.isCheck() ? "You are in check. " : ""}Your turn.`;
  return (
    <Page title="Play chess">
      <Heading sub="You are white. Tap a piece to see where it can go.">Play chess</Heading>
      <Split>
        <ChessBoard game={game} last={lastOf(game)} locked={thinking || Boolean(end)} onMove={onMove} />
        <div className="flex flex-col gap-4">
          <p role="status" className="min-h-14 text-[1.125rem] font-bold">{says}</p>
          <Choice label="How strong is the computer?" options={[[0, "Easy"], [1, "Medium"], [2, "Strong"]]} value={level} onPick={(n) => put({ level: n })} />
          <div className="flex flex-wrap gap-2">
            <button type="button" className="chip disabled:opacity-60" disabled={thinking || moves.length < 2} onClick={() => put({ moves: moves.slice(0, moves.length % 2 ? -1 : -2) })}>Take my move back</button>
            <button type="button" className="chip" onClick={() => { if (moves.length && !end && !sure) return setSure(true); setSure(false); put({ moves: [] }); }}>{sure ? "Tap again to start over" : "New game"}</button>
          </div>
          {s.games.won > 0 && <p className="small">Games you won: {s.games.won}</p>}
          <Rules />
          <Link to="/games/chess" className="link self-start">Chess puzzles</Link>
        </div>
      </Split>
    </Page>
  );
}
