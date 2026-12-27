import { useEffect, useRef, useState } from "react";
import { useAccount } from "../lib/account.jsx";
import { useStore } from "../lib/store.jsx";
import { Icon } from "./ui.jsx";

/** Spending notes: one number and one word. */
export default function Spend({ onClose }) {
  const { s, set, today } = useStore();
  const { user } = useAccount();
  const box = useRef(null);
  const amountBox = useRef(null);
  const [amount, setAmount] = useState("");
  const [what, setWhat] = useState("");
  const [wrong, setWrong] = useState(false);
  useEffect(() => box.current.showModal(), []);
  const mine = s.spend.filter((x) => x.day === today);

  const add = (e) => {
    e.preventDefault();
    const n = Number(amount.replace(/[,\s]/g, ""));
    if (!amount.trim() || !(n >= 0) || !Number.isFinite(n)) return setWrong(true);
    set((x) => ({ ...x, spend: [...x.spend, { id: crypto.randomUUID(), day: today, amount: n, what: what.trim() || "Something" }] }));
    setAmount("");
    setWhat("");
    setWrong(false);
    amountBox.current.focus();
  };
  return (
    <dialog ref={box} onClose={onClose} aria-labelledby="spend" className="paper overflow-y-auto p-6">
      <div className="flex items-start justify-between gap-4">
        <h2 id="spend" className="big text-[2.2rem]!">Today’s spending</h2>
        <button type="button" aria-label="Close" onClick={() => box.current.close()} className="round size-11 border-[1.5px] border-(--edge)">
          <Icon name="close" size={18} />
        </button>
      </div>
      <form onSubmit={add} className="mt-5 grid grid-cols-2 gap-3" noValidate>
        <label className="flex flex-col gap-1.5 font-bold">
          Number
          <input ref={amountBox} autoFocus className="field font-normal" inputMode="decimal" autoComplete="off" value={amount} onChange={(e) => setAmount(e.target.value)} aria-invalid={wrong} aria-describedby={wrong ? "spend-wrong" : undefined} />
        </label>
        <label className="flex flex-col gap-1.5 font-bold">
          What for?
          <input className="field font-normal" autoComplete="off" maxLength={40} value={what} onChange={(e) => setWhat(e.target.value)} />
        </label>
        {wrong && (
          <p id="spend-wrong" role="alert" className="col-span-2 font-semibold">
            Write the amount as a number, such as 150.
          </p>
        )}
        <button className="btn line col-span-2">Add it</button>
      </form>
      <ul className="rows mt-5" aria-label="Written down today">
        {mine.map((x) => (
          <li key={x.id} className="flex items-center gap-3 py-1.5">
            <span className="min-w-0 flex-1">{x.what}</span>
            <strong className="tabular-nums">{x.amount.toLocaleString("en")}</strong>
            <button type="button" aria-label={`Remove ${x.what}, ${x.amount}`} className="round size-11" onClick={() => set((y) => ({ ...y, spend: y.spend.filter((z) => z.id !== x.id) }))}>
              <Icon name="close" size={16} />
            </button>
          </li>
        ))}
      </ul>
      <p className="small mt-4">{mine.length ? `Together: ${mine.reduce((a, x) => a + x.amount, 0).toLocaleString("en")}. ` : ""}{user ? "These notes are saved in your account." : "These notes stay in this browser."}</p>
      <button type="button" className="btn mt-4 w-full" onClick={() => box.current.close()}>
        Done
      </button>
    </dialog>
  );
}
