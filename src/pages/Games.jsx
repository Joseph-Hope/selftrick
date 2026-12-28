import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { Bar, Heading, Page, RowLink } from "../components/ui.jsx";
import { puzzles } from "../content/puzzles.js";
import { dealPairs, dealSums, readNumber, record } from "../lib/games.js";
import { useStore } from "../lib/store.jsx";

export function Games() {
  const g = useStore().s.games;
  return (
    <Page title="Mind games">
      <Heading sub="Short games to wake your mind up or to rest between lessons. Nothing here is timed.">Mind games</Heading>
      <div className="rows max-w-2xl">
        <RowLink to="/games/chess" title="Chess" text={`Play the computer, or solve puzzles. ${g.puzzles.length} of ${puzzles.length} solved`} />
        <RowLink to="/games/pairs" title="Find the pairs" text={g.pairs ? `Your best: ${g.pairs} turns` : "Turn two cards and remember where they are"} />
        <RowLink to="/games/order" title="Remember the order" text={g.order ? `Your best: ${g.order} in a row` : "Watch the numbers light up, then repeat them"} />
        <RowLink to="/games/sums" title="Money sums" text={g.sums ? `Your best: ${g.sums} of 8` : "Eight small sums from daily life"} />
      </div>
      <p className="small max-w-2xl">These games are for fun and practice. Playing makes you better at the game itself. There is no strong proof that it makes you smarter at other things.</p>
    </Page>
  );
}

const list = { pairs: Pairs, order: Order, sums: Sums };
export function MindGame() {
  const { id } = useParams();
  const [round, setRound] = useState(0);
  if (!Object.hasOwn(list, id)) return <Navigate to="/games" replace />;
  const One = list[id];
  return <One key={id + round} again={() => setRound(round + 1)} />;
}

function End({ children, again }) {
  const ref = useRef(null);
  useEffect(() => ref.current.focus(), []);
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <p ref={ref} tabIndex={-1} role="status" className="glass card text-[1.125rem] font-bold outline-none">{children}</p>
      <div className="flex flex-wrap gap-2.5">
        <button type="button" className="btn line flex-1" onClick={again}>Play again</button>
        <Link to="/today" className="btn flex-1">Back to today</Link>
      </div>
    </div>
  );
}

const drawings = {
  star: "M12 2l3 7 7 .5-5.500 4.500 2 7.500L12 17l-6.500 4.500 2-7.500L2 9.500 9 9z",
  circle: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z",
  square: "M4 4h16v16H4z",
  triangle: "M12 3l10 18H2z",
  heart: "M12 21C4 15 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-2 7-10 13z",
  moon: "M20 15A9 9 0 1 1 10 3a7.500 7.500 0 0 0 10 12z",
  cross: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
  drop: "M12 2c5 7 7 10 7 13a7 7 0 0 1-14 0c0-3 2-6 7-13z",
};

function Pairs({ again }) {
  const { set } = useStore();
  const [cards] = useState(() => dealPairs());
  const [open, setOpen] = useState([]);
  const [found, setFound] = useState([]);
  const [turns, setTurns] = useState(0);
  const [say, setSay] = useState("");
  const done = found.length === 8;
  const turn = (i) => {
    if (open.includes(i) || found.includes(cards[i])) return;
    // Two cards stay open until the person turns the next one, so there is no hurry to remember them.
    if (open.length !== 1) {
      setOpen([i]);
      return setSay(cards[i]);
    }
    const [first] = open;
    const n = turns + 1;
    setTurns(n);
    setOpen([first, i]);
    if (cards[first] !== cards[i]) return setSay(`${cards[i]}. Not a pair.`);
    setSay(`${cards[i]}. A pair.`);
    setFound([...found, cards[i]]);
    if (found.length === 7) set((x) => record(x, { pairs: n }));
  };
  return (
    <Page title="Find the pairs">
      <Heading sub="Turn two cards. Two of the same stay open.">Find the pairs</Heading>
      <p className="font-bold">{turns} turns, {found.length} of 8 pairs</p>
      <div className="grid w-full max-w-md grid-cols-4 gap-2.5">
        {cards.map((c, i) => {
          const got = found.includes(c);
          const up = got || open.includes(i);
          return (
            <button key={i} type="button" onClick={() => turn(i)} aria-label={`Card ${i + 1}, ${up ? c : "face down"}${got ? ", found" : ""}`} className={`grid aspect-square place-items-center rounded-2xl border-2 ${up ? "border-(--mark) bg-(--card) text-(--mark)" : "border-transparent bg-(--btn)"} ${got ? "opacity-70" : ""}`}>
              {up && <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-3/5"><path d={drawings[c]} /></svg>}
            </button>
          );
        })}
      </div>
      <p className="sr-only" role="status">{say}</p>
      {done ? <End again={again}>You found them all in {turns} turns.</End> : <Link to="/games" className="link self-start">All games</Link>}
    </Page>
  );
}

function Order({ again }) {
  const { set } = useStore();
  const more = (l) => [...l, 1 + Math.floor(Math.random() * 4)];
  const [row, setRow] = useState([]);
  const [lit, setLit] = useState(null); // the place in the row that is shown now
  const [typed, setTyped] = useState([]);
  const [lost, setLost] = useState(false);
  const showing = lit !== null;
  useEffect(() => {
    if (lit === null) return;
    const t = setTimeout(() => setLit(lit + 1 < row.length * 2 ? lit + 1 : null), lit % 2 ? 700 : 350);
    return () => clearTimeout(t);
  }, [lit, row]);
  const next = () => {
    setRow(more(row));
    setTyped([]);
    setLit(0);
  };
  const press = (n) => {
    if (showing || !row.length || lost || typed.length === row.length) return;
    if (row[typed.length] !== n) {
      set((x) => record(x, { order: row.length - 1 }));
      return setLost(true);
    }
    setTyped([...typed, n]);
  };
  const right = row.length > 0 && typed.length === row.length;
  const now = showing && lit % 2 ? row[(lit - 1) / 2] : null;
  return (
    <Page title="Remember the order">
      <Heading sub="Watch the numbers light up. Then press them in the same order. Each round adds one.">Remember the order</Heading>
      <p role="status" className="min-h-6 text-[1.125rem] font-bold">
        {showing ? (now ? `Watch: ${now}` : "Watch") : lost ? "" : right ? `Right. That was ${row.length}.` : row.length ? `Your turn: ${typed.length} of ${row.length}` : "Ready when you are."}
      </p>
      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((n) => (
          <button key={n} type="button" aria-disabled={showing || !row.length || right || lost} onClick={() => press(n)} className={`big h-32 rounded-3xl border-4 text-[3.5rem]! ${now === n ? "border-(--ink) bg-(--btn) text-(--btnink)" : "border-(--line) bg-(--card)"}`}>
            {n}
          </button>
        ))}
      </div>
      {lost ? (
        <End again={again}>{row.length > 1 ? `You remembered ${row.length - 1} in a row.` : "That was a short one."} The order was {row.join(", ")}.</End>
      ) : (
        <div className="flex max-w-sm flex-col gap-2">
          {(right || !row.length) && !showing && <button type="button" className="btn" onClick={next}>{row.length ? "Next round" : "Start"}</button>}
          {row.length > 0 && !right && !showing && typed.length === 0 && <button type="button" className="btn line" onClick={() => setLit(0)}>Show me again</button>}
          <Link to="/games" className="link self-start">All games</Link>
        </div>
      )}
    </Page>
  );
}

function Sums({ again }) {
  const { set } = useStore();
  const [sums] = useState(() => dealSums());
  const [at, setAt] = useState(0);
  const [text, setText] = useState("");
  const [told, setTold] = useState(null); // null, "right" or "wrong"
  const [empty, setEmpty] = useState(false);
  const [score, setScore] = useState(0);
  const field = useRef(null);
  const sum = sums[at];
  const submit = (e) => {
    e.preventDefault();
    if (told) {
      if (at === 7) set((x) => record(x, { sums: score }));
      setAt(at + 1);
      setText("");
      setTold(null);
      return field.current?.focus();
    }
    const n = readNumber(text);
    if (Number.isNaN(n)) return setEmpty(true);
    setEmpty(false);
    setTold(n === sum.is ? "right" : "wrong");
    if (n === sum.is) setScore(score + 1);
  };
  return (
    <Page title="Money sums">
      <Heading sub="Paper and a pen are allowed.">Money sums</Heading>
      {sum ? (
        <form onSubmit={submit} noValidate className="flex max-w-2xl flex-col gap-4">
          <p className="small">{at + 1} of 8</p>
          <Bar at={at} of={8} />
          <label className="flex flex-col gap-3 text-[1.375rem] leading-snug font-bold">
            {sum.ask}
            <input ref={field} className="field font-normal" inputMode="decimal" autoComplete="off" maxLength={12} readOnly={Boolean(told)} value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <p role="status" className="min-h-6 font-bold">{told === "right" ? "Right." : told ? `It is ${sum.is}.` : empty ? "Type a number first." : ""}</p>
          <button className="btn sm:w-fit sm:px-12">{!told ? "Check" : at === 7 ? "See how it went" : "Next sum"}</button>
        </form>
      ) : (
        <End again={again}>You had {score} of 8 right.</End>
      )}
      <Link to="/games" className="link self-start">All games</Link>
    </Page>
  );
}
