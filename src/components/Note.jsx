import { useEffect, useRef } from "react";
import { useAccount } from "../lib/account.jsx";
import { useStore } from "../lib/store.jsx";
import { Icon } from "./ui.jsx";

/** One note on one lesson or video. It saves while the person types. */
export default function Note({ id, label = "My note" }) {
  const { s, set } = useStore();
  const { user } = useAccount();
  const write = (text) => set((x) => ({ ...x, notes: { ...x.notes, [id]: { text, at: new Date().toISOString() } } }));
  return (
    <label className="flex flex-col gap-1.5 font-bold">
      {label}
      <textarea className="field font-normal" rows={3} maxLength={1000} value={s.notes[id]?.text ?? ""} onChange={(e) => write(e.target.value)} />
      <span className="small font-normal">{user ? "Saves as you type, in your account." : "Saves as you type, in this browser."}</span>
    </label>
  );
}

export function NoteBox({ id, title, onClose }) {
  const box = useRef(null);
  useEffect(() => box.current.showModal(), []);
  return (
    <dialog ref={box} onClose={onClose} aria-labelledby="note" className="paper overflow-y-auto p-6">
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 id="note" className="text-xl!">{title}</h2>
        <button type="button" aria-label="Close" onClick={() => box.current.close()} className="round size-11 shrink-0 border-[1.5px] border-(--edge)">
          <Icon name="close" size={18} />
        </button>
      </div>
      <Note id={id} />
      <button type="button" className="btn mt-4 w-full" onClick={() => box.current.close()}>Done</button>
    </dialog>
  );
}
