import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { Choice, Heading, Page } from "../components/ui.jsx";
import { helpline } from "../content/journeys.js";
import { getClient, useAccount } from "../lib/account.jsx";
import { markActive } from "../lib/engine.js";
import { forgetCopy, useJournal } from "../lib/journal.js";
import { shrink } from "../lib/picture.js";
import { useStore } from "../lib/store.jsx";

const prompts = [
  "What went well today, even a little?",
  "What did you learn today?",
  "What would you like to do differently tomorrow?",
  "Who or what helped you today?",
  "What took your energy, and what gave you some?",
  "What are you proud of this week?",
  "What is one thing you want to remember about today?",
];
const states = {
  copying: "Saving a copy in your account",
  copied: "A copy is in your account",
  full: "There is no room for more pictures in the account. The newest ones are only in this browser.",
  waiting: "Not copied yet. It will try again when you open this page.",
  broken: "This browser is not letting Selftrick keep a journal. It may be in private mode.",
};
const nice = (day) => new Date(`${day}T12:00:00`).toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" });

/** A button that opens the camera, or the pictures on the device. */
function Picture({ camera, onPick, children }) {
  return (
    <label className="chip relative inline-flex cursor-pointer items-center focus-within:outline-3 focus-within:outline-offset-3">
      {children}
      <input type="file" accept="image/*" capture={camera ? "environment" : undefined} className="absolute inset-0 cursor-pointer opacity-0" onChange={(e) => { const [file] = e.target.files; e.target.value = ""; if (file) onPick(file); }} />
    </label>
  );
}

export default function Journal() {
  const { s, set, pref, today } = useStore();
  const { user } = useAccount();
  const inAccount = Boolean(user && s.prefs.journalCopy);
  const { entries, state, save, remove } = useJournal(inAccount ? getClient : null);
  const [kind, setKind] = useState("journal");
  const [edit, setEdit] = useState(null);
  const [body, setBody] = useState("");
  const [img, setImg] = useState(null);
  const [say, setSay] = useState("");
  const [sure, setSure] = useState(null);
  const text = useRef(null);
  const photos = kind === "photo";
  const list = (entries ?? []).filter((e) => e.kind === kind);
  const withPicture = list.filter((e) => e.img);
  const clear = () => {
    setEdit(null);
    setBody("");
    setImg(null);
  };
  useEffect(() => {
    if (!say) return;
    const t = setTimeout(() => setSay(""), 6000);
    return () => clearTimeout(t);
  }, [say]);

  const pick = async (file) => {
    try {
      setImg(await shrink(file, 1000, 0.6));
      setSay("");
    } catch {
      setSay("That file could not be opened as a picture. Try another one.");
    }
  };
  const submit = async (e) => {
    e.preventDefault();
    if (photos ? !img : !img && !body.trim()) return setSay(photos ? "Take or choose a picture first." : "Write something, or add a picture, first.");
    try {
      await save({ id: edit?.id ?? crypto.randomUUID(), kind, day: edit?.day ?? today, body: body.trim(), img });
      if (!edit) set((x) => markActive(x, today));
      clear();
      setSay("Saved.");
    } catch {
      setSay("That was not saved. This browser may be full or in private mode.");
    }
  };
  const keep = async (copy) => {
    if (copy || !s.prefs.journalCopy) return pref({ journalCopy: copy });
    try {
      await forgetCopy(getClient);
      pref({ journalCopy: false });
      setSay("The copy is gone from your account. Your journal is still in this browser.");
    } catch {
      setSay("The copy could not be removed. Check your connection and try again.");
    }
  };

  return (
    <Page title="Journal">
      <Heading sub={photos ? "A room, a drawing, a keyboard, a run. Take a picture now and again, and see the change." : "Write a little, or take a picture of your paper journal."}>{photos ? "Progress photos" : "My journal"}</Heading>
      <Choice hideLabel label="What to show" options={[["journal", "Journal"], ["photo", "Progress photos"]]} value={kind} onPick={(k) => { setKind(k); clear(); setSay(""); }} />
      <form onSubmit={submit} noValidate className="flex max-w-2xl flex-col gap-4">
        <label className="flex flex-col gap-2 text-[1.125rem] font-bold">
          {edit ? nice(edit.day) : photos ? "What does it show?" : prompts[new Date(`${today}T12:00:00`).getDate() % prompts.length]}
          {photos ? (
            <input ref={text} className="field font-normal" maxLength={120} placeholder="Week 2 of piano" value={body} onChange={(e) => setBody(e.target.value)} />
          ) : (
            <textarea ref={text} className="field py-3! font-normal" rows={5} maxLength={5000} value={body} onChange={(e) => setBody(e.target.value)} />
          )}
        </label>
        {img && (
          <div className="flex flex-col items-start gap-2">
            <img src={img} alt="The picture you added" className="max-h-72 rounded-2xl" />
            <button type="button" className="link" onClick={() => setImg(null)}>Take the picture out</button>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <Picture camera onPick={pick}>Take a picture</Picture>
          <Picture onPick={pick}>Choose a picture</Picture>
        </div>
        <p role="status" className="min-h-6 font-semibold">{say}</p>
        <div className="flex gap-2.5">
          <button className="btn sm:px-12">{edit ? "Save the change" : "Save"}</button>
          {edit && <button type="button" className="btn line" onClick={clear}>Leave it as it was</button>}
        </div>
      </form>

      {photos && withPicture.length > 1 && (
        <section>
          <h2>First and newest</h2>
          <div className="mt-2 grid max-w-2xl grid-cols-2 gap-3">
            {[withPicture.at(-1), withPicture[0]].map((e) => (
              <figure key={e.id}>
                <img src={e.img} alt={e.body || "Progress photo"} className="aspect-[3/4] w-full rounded-2xl object-cover" />
                <figcaption className="small mt-1">{nice(e.day)}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {list.length > 0 && (
        <section>
          <h2>{photos ? "All photos" : "Earlier"}</h2>
          <ul className="rows mt-2 max-w-2xl">
            {list.map((e) => (
              <li key={e.id} className="flex flex-col gap-2.5 py-4">
                <h3 className="font-bold">{nice(e.day)}</h3>
                {e.body && <p className="break-words whitespace-pre-wrap">{e.body}</p>}
                {e.img && <img src={e.img} alt={e.body ? "" : photos ? "Progress photo" : "A picture in your journal"} loading="lazy" className="max-h-96 self-start rounded-2xl" />}
                <div className="flex flex-wrap gap-2">
                  <button type="button" className="chip" aria-label={`Change the entry of ${nice(e.day)}`} onClick={() => { setEdit(e); setBody(e.body); setImg(e.img); text.current?.focus(); }}>Change</button>
                  <button type="button" className="chip" aria-label={`Remove the entry of ${nice(e.day)}`} onClick={() => { if (sure !== e.id) return setSure(e.id); setSure(null); if (edit?.id === e.id) clear(); remove(e).then(() => setSay("Removed.")).catch(() => setSay("That was not removed. Try again.")); }}>{sure === e.id ? "Tap again to remove it" : "Remove"}</button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="glass card flex max-w-2xl flex-col gap-3">
        {user ? <Choice label="Where is it kept?" options={[[false, "Only in this browser"], [true, "Also in my account"]]} value={inAccount} onPick={keep} /> : <h2>Where is it kept?</h2>}
        <p className="soft">
          {inAccount
            ? "Nobody else can see it in the app. The people who run Selftrick look after the database, so they could reach what is stored there."
            : "It never leaves this browser. If you clear the browser or lose the device, it is gone. Some phones also clear sites you have not opened for a week."}{" "}
          {!user && <Link to="/account" className="font-bold underline underline-offset-4">Sign in to keep a copy</Link>}
        </p>
        <p role="status" className="small">{states[state]}</p>
      </section>
      <p className="small max-w-2xl">Nobody reads your journal, so it cannot send help. If something feels too heavy, talk to someone you trust or <a href={helpline} target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4">find a free helpline</a>.</p>
    </Page>
  );
}
