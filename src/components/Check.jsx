import { useEffect, useRef, useState } from "react";
import { daily, helpline } from "../content/journeys.js";
import { useStore } from "../lib/store.jsx";
import { Choice, Icon } from "./ui.jsx";

/** One check a day for the "Notice" week. It never leaves this device. */
export default function Check({ about, onClose }) {
  const { s, set, today } = useStore();
  const box = useRef(null);
  const c = daily[about];
  const old = s.log.find((x) => x.about === about && x.day === today);
  const [n, setN] = useState(old?.n ?? null);
  const [what, setWhat] = useState(old?.what ?? "");
  const [wrong, setWrong] = useState(false);
  useEffect(() => box.current.showModal(), []);
  const save = (e) => {
    e.preventDefault();
    if (!n) return setWrong(true);
    const next = { id: old?.id ?? crypto.randomUUID(), day: today, about, n, what: what.trim() };
    set((x) => ({ ...x, log: [...x.log.filter((y) => y.id !== next.id), next] }));
    box.current.close();
  };
  return (
    <dialog ref={box} onClose={onClose} aria-labelledby="check" className="paper overflow-y-auto p-6">
      <div className="flex items-start justify-between gap-4">
        <h2 id="check" className="big text-[2.2rem]!">Today’s check</h2>
        <button type="button" aria-label="Close" onClick={() => box.current.close()} className="round size-11 border-[1.5px] border-(--edge)">
          <Icon name="close" size={18} />
        </button>
      </div>
      <form onSubmit={save} className="mt-5 flex flex-col gap-5" noValidate>
        <Choice label={c.ask} options={c.options} value={n} onPick={(x) => { setN(x); setWrong(false); }} />
        {wrong && <p role="alert" className="font-semibold">Choose one answer first.</p>}
        <div role="status" className={n >= c.heavy ? "text-[0.9375rem]" : "sr-only"}>
          {n >= c.heavy && (
            <p>
              That sounds heavy. You don’t have to carry it alone. Talk to someone you trust, or <a href={helpline} target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4">find a free helpline</a>.
            </p>
          )}
        </div>
        <label className="flex flex-col gap-1.5 font-bold">
          {c.more}
          <input className="field font-normal" autoComplete="off" maxLength={80} value={what} onChange={(e) => setWhat(e.target.value)} />
          <span className="small font-normal">You can leave this empty. Your check stays on this device.</span>
        </label>
        <button className="btn">Save</button>
      </form>
    </dialog>
  );
}
