import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router";
import { Bar, Heading, Page, RowLink } from "../components/ui.jsx";
import { decks } from "../content/cards.js";
import { answer, dueCount, round } from "../lib/cards.js";
import { useStore } from "../lib/store.jsx";

const MOST = 300; // own cards

export function Cards() {
  const { s, today } = useStore();
  const due = dueCount(s, today);
  const mine = Object.values(s.mine).filter((c) => c.q).length;
  return (
    <Page title="Flash cards">
      <Heading sub="Read the question, think of the answer, then look. Cards you do not know come back sooner.">Flash cards</Heading>
      {due > 0 ? (
        <Link to="/cards/today" className="btn sm:w-fit sm:px-12">{due === 1 ? "Practise 1 card" : `Practise ${Math.min(due, 10)} cards`}</Link>
      ) : (
        <p className="glass card">No cards are waiting. Cards join here when you finish a lesson. You can also open a deck or make your own.</p>
      )}
      <section>
        <h2 className="big text-[1.9rem]!">Decks</h2>
        <div className="rows mt-2">
          <RowLink to="/cards/mine" title="My own cards" text={mine ? `${mine} made by you` : "Make your first card"} />
          {Object.entries(decks).map(([id, d]) => (
            <RowLink key={id} to={`/cards/${id}`} title={d.name} text={`${d.cards.length} cards, ${d.cards.filter((_, i) => s.cards[`${id}:${i}`]?.gap >= 2).length} you know well`} />
          ))}
        </div>
      </section>
    </Page>
  );
}

export function Deck() {
  const { id } = useParams();
  if (id === "mine") return <Mine />;
  if (id !== "today" && id !== "practise" && !Object.hasOwn(decks, id)) return <Navigate to="/cards" replace />;
  const deck = id === "today" ? undefined : id === "practise" ? "mine" : id;
  const name = id === "today" ? "Today’s cards" : id === "practise" ? "My own cards" : decks[id].name;
  return <Round key={id} deck={deck} name={name} note={decks[id]?.note} />;
}

function Round({ deck, name, note }) {
  const { s, set, today } = useStore();
  const [start] = useState(() => round(s, today, deck));
  const [left, setLeft] = useState(start);
  const [shown, setShown] = useState(false);
  const [missed, setMissed] = useState([]); // these come once more at the end of the round, and again tomorrow
  const ref = useRef(null);
  const card = left[0];
  const done = start.length - new Set(left.map((c) => c.id)).size;
  useEffect(() => {
    if (left !== start) ref.current?.focus();
  }, [left, start]);

  const say = (knew) => {
    const again = missed.includes(card.id);
    if (!again) set((x) => answer(x, card.id, knew, today));
    if (!knew && !again) setMissed([...missed, card.id]);
    setLeft(knew || again ? left.slice(1) : [...left.slice(1), card]);
    setShown(false);
  };

  return (
    <Page title={name}>
      <Heading sub={note}>{name}</Heading>
      {card ? (
        <div className="flex max-w-2xl flex-col gap-4">
          <p className="small">{done} of {start.length} done</p>
          <Bar at={done} of={start.length} />
          <section className="glass card flex min-h-64 flex-col justify-center gap-4">
            <h2 ref={ref} tabIndex={-1} className="text-[1.5rem]! break-words outline-none">{card.q}</h2>
            <div aria-live="polite">{shown && <p className="border-t border-(--line) pt-4 text-[1.125rem] break-words whitespace-pre-wrap">{card.a}</p>}</div>
          </section>
          {shown ? (
            <div className="flex gap-2.5">
              <button type="button" className="btn line flex-1 px-3!" onClick={() => say(false)}>Not yet</button>
              <button type="button" className="btn flex-1 px-3!" onClick={() => say(true)}>I knew it</button>
            </div>
          ) : (
            <button type="button" className="btn" onClick={() => setShown(true)}>Show the answer</button>
          )}
        </div>
      ) : (
        <div className="flex max-w-2xl flex-col gap-4">
          <p ref={ref} tabIndex={-1} role="status" className="glass card outline-none">
            {start.length ? `Done. You knew ${start.length - missed.length} of ${start.length}. ${missed.length ? "The others come back tomorrow." : ""}` : "Nothing is waiting in this deck today. Each card comes back when it is time."}
          </p>
        </div>
      )}
      <Link to="/cards" className="link self-start">All decks</Link>
    </Page>
  );
}

function Mine() {
  const { s, set, today } = useStore();
  const [edit, setEdit] = useState(null); // the id of the card being changed
  const [q, setQ] = useState("");
  const [a, setA] = useState("");
  const [say, setSay] = useState("");
  const first = useRef(null);
  const list = Object.entries(s.mine).filter(([, c]) => c.q).sort((x, y) => y[1].at.localeCompare(x[1].at));
  const due = round(s, today, "mine").length;
  const put = (id, card) => set((x) => ({ ...x, mine: { ...x.mine, [id]: { ...card, at: new Date().toISOString() } } }));
  const save = (e) => {
    e.preventDefault();
    if (!q.trim() || !a.trim()) return setSay("Write both sides first.");
    if (!edit && list.length >= MOST) return setSay(`You have ${MOST} cards, which is the most. Remove one first.`);
    put(edit ?? crypto.randomUUID(), { q: q.trim(), a: a.trim() });
    setSay("Saved.");
    setEdit(null);
    setQ("");
    setA("");
    first.current.focus();
  };
  return (
    <Page title="My own cards">
      <Heading>My own cards</Heading>
      {due > 0 && <Link to="/cards/practise" className="btn sm:w-fit sm:px-12">{due === 1 ? "Practise 1 card" : `Practise ${due} cards`}</Link>}
      <form onSubmit={save} noValidate className="flex max-w-2xl flex-col gap-4">
        <h2>{edit ? "Change this card" : "Make a card"}</h2>
        <label className="flex flex-col gap-1.5 font-bold">
          Question
          <input ref={first} className="field font-normal" maxLength={200} value={q} onChange={(e) => { setQ(e.target.value); setSay(""); }} />
        </label>
        <label className="flex flex-col gap-1.5 font-bold">
          Answer
          <textarea className="field py-3! font-normal" rows={3} maxLength={500} value={a} onChange={(e) => { setA(e.target.value); setSay(""); }} />
        </label>
        <p role="status" className="small min-h-5">{say}</p>
        <button className="btn sm:w-fit sm:px-12">{edit ? "Save the change" : "Save the card"}</button>
      </form>
      {list.length > 0 && (
        <ul className="rows max-w-2xl">
          {list.map(([id, c]) => (
            <li key={id} className="flex flex-wrap items-center gap-3 py-3.5">
              <span className="min-w-0 flex-1 basis-52">
                <span className="block font-bold break-words">{c.q}</span>
                <span className="small break-words">{c.a}</span>
              </span>
              <button type="button" className="chip" aria-label={`Change the card: ${c.q}`} onClick={() => { setEdit(id); setQ(c.q); setA(c.a); setSay(""); first.current.focus(); }}>Change</button>
              <button type="button" className="chip" aria-label={`Remove the card: ${c.q}`} onClick={() => { put(id, { q: "", a: "" }); if (edit === id) { setEdit(null); setQ(""); setA(""); } setSay("Removed."); }}>Remove</button>
            </li>
          ))}
        </ul>
      )}
      <Link to="/cards" className="link self-start">All decks</Link>
    </Page>
  );
}
