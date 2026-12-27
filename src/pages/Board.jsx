import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import { Choice, Heading, Page, Split } from "../components/ui.jsx";
import { ways, whens } from "../content/ways.js";
import { wishRoom } from "../lib/engine.js";
import { useStore } from "../lib/store.jsx";

const tones = { day: ["#c8240d", "#120907", "#8f1408", "#b4400a"], night: ["#6d28d9", "#1a0e33", "#3a1a78", "#7c3aed"] };

/** Make a picture small enough to keep in the browser. */
async function shrink(file) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, 640 / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.75);
}

export function Board() {
  const { s } = useStore();
  const set = tones[document.documentElement.dataset.theme === "night" ? "night" : "day"];
  const room = wishRoom(s);
  return (
    <Page title="The life I am building">
      <Heading sub={s.wishes.length ? "Each wish fills up as you act." : "Add one thing you want in your life. It becomes a small plan."}>The life I am building</Heading>
      {s.wishes.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-3 lg:gap-5">
          {s.wishes.map((w, i) => (
            <li key={w.id}>
              <Link to={`/board/${w.id}`} className="relative flex h-full min-h-44 flex-col gap-2 overflow-hidden rounded-[18px] p-3.5 text-white lg:min-h-64 lg:p-5" style={{ background: w.img ? `linear-gradient(rgb(0 0 0 / .45), rgb(0 0 0 / .7)), url(${w.img}) center / cover` : set[i % 4] }}>
                {!w.img && <span aria-hidden="true" className="dots absolute inset-0 [--dots:rgb(255_255_255/0.45)] [mask-image:linear-gradient(200deg,#000,transparent_65%)]" />}
                <span className="big relative flex-1 text-[1.9rem] hyphens-auto lg:text-[2.6rem]">{w.title}</span>
                <span className="relative text-[0.9375rem] font-semibold">{w.done.length} of 3 steps</span>
                <span aria-hidden="true" className="relative h-1.5 rounded-full" style={{ background: `linear-gradient(90deg, #fff ${(w.done.length / 3) * 100}%, rgb(255 255 255 / .3) 0)` }} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {room ? <Link to="/board/new" className="btn sm:w-fit sm:px-12">Add a wish</Link> : <p className="soft">Three wishes at a time is enough. Finish one to add another.</p>}
    </Page>
  );
}

export function NewWish() {
  const { s, set } = useStore();
  const go = useNavigate();
  const [title, setTitle] = useState("");
  const [so, setSo] = useState("");
  const [way, setWay] = useState("start");
  const [img, setImg] = useState(null);
  const [wrong, setWrong] = useState("");
  if (!wishRoom(s)) return <Navigate to="/board" replace />;
  const pick = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setImg(await shrink(file));
      setWrong("");
    } catch {
      setWrong("picture");
    }
  };
  const save = (e) => {
    e.preventDefault();
    if (!title.trim()) return setWrong("title");
    const id = crypto.randomUUID();
    set((x) => ({ ...x, wishes: [...x.wishes, { id, title: title.trim(), so: so.trim(), way, img, done: [] }] }));
    go(`/board/${id}`, { replace: true });
  };
  return (
    <Page title="Add a wish">
      <Heading>Add a wish</Heading>
      <form onSubmit={save} noValidate className="flex max-w-2xl flex-col gap-6">
        <label className="flex flex-col gap-2 font-bold">
          What do you want?
          <input className="field font-normal" maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Play three songs on the piano" aria-invalid={wrong === "title"} aria-describedby={wrong === "title" ? "wish-wrong" : undefined} />
          {wrong === "title" && <span id="wish-wrong" role="alert">Write a few words first.</span>}
        </label>
        <label className="flex flex-col gap-2 font-bold">
          So that... (you can skip this)
          <input className="field font-normal" maxLength={80} value={so} onChange={(e) => setSo(e.target.value)} placeholder="I can play for my family" />
        </label>
        <Choice label="What usually stops you?" options={Object.entries(ways).map(([id, w]) => [id, w.label])} value={way} onPick={setWay} />
        <div className="flex flex-col gap-2">
          <label className="flex flex-col gap-2 font-bold">
            A picture (you can skip this)
            <input type="file" accept="image/*" onChange={pick} className="min-h-11 max-w-full font-normal file:mr-4 file:min-h-11 file:rounded-full file:border-[1.5px] file:border-solid file:border-(--edge) file:bg-transparent file:px-5 file:font-semibold file:text-(--ink)" />
          </label>
          {wrong === "picture" && <p role="alert" className="font-semibold">That file could not be opened as a picture. Try another one.</p>}
          {img && <img src={img} alt="Your picture" className="max-h-52 w-fit rounded-2xl" />}
          <p className="small">Your picture stays in this browser.</p>
        </div>
        <button className="btn sm:w-fit sm:px-12">Make my plan</button>
      </form>
    </Page>
  );
}

const useWish = () => {
  const { s, set } = useStore();
  const { id } = useParams();
  const change = (x) => set((y) => ({ ...y, wishes: y.wishes.map((w) => (w.id === id ? { ...w, ...x } : w)) }));
  return { wish: s.wishes.find((w) => w.id === id), change, remove: () => set((y) => ({ ...y, wishes: y.wishes.filter((w) => w.id !== id) })) };
};

export function Goal() {
  const { wish, change, remove } = useWish();
  const go = useNavigate();
  const [open, setOpen] = useState(null);
  const [sure, setSure] = useState(false);
  if (!wish) return <Navigate to="/board" replace />;
  const flip = (i) => change({ done: wish.done.includes(i) ? wish.done.filter((d) => d !== i) : [...wish.done, i] });
  return (
    <Page title={wish.title}>
      <Heading sub={wish.so && `So that ${wish.so}`}>{wish.title}</Heading>
      <ol className="rows max-w-3xl">
        {ways[wish.way].steps.map(([text, small], i) => (
          <li key={text} className="py-3.5">
            <label className="flex cursor-pointer gap-4">
              <input type="checkbox" checked={wish.done.includes(i)} onChange={() => flip(i)} className="mt-1 size-7 shrink-0 accent-(--btn)" />
              <span>
                <span className="small block font-bold">{whens[i]}</span>
                <span className={`text-[1.125rem] font-semibold ${wish.done.includes(i) ? "text-(--soft) line-through" : ""}`}>{text}</span>
              </span>
            </label>
            {open === i && <p className="mt-2 ml-11">{small}</p>}
            <div className="ml-11 flex flex-wrap gap-x-6">
              <button type="button" className="link" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{open === i ? "Hide the smaller step" : "Make it smaller"}</button>
              <Link to="/with" state={{ task: open === i ? small : text }} className="link inline-flex items-center">Do it with me</Link>
            </div>
          </li>
        ))}
      </ol>
      {wish.done.length === 3 && <p role="status" className="text-[1.125rem] font-bold">You did all three steps. This wish no longer takes a place on your board.</p>}
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Link to={`/board/${wish.id}/ways`} className="btn">Show me other ways</Link>
        <button type="button" className="btn line" onClick={() => { if (!sure) return setSure(true); remove(); go("/board"); }}>
          {sure ? "Tap again to remove it" : "Remove this wish"}
        </button>
      </div>
    </Page>
  );
}

export function Ways() {
  const { wish, change } = useWish();
  const go = useNavigate();
  if (!wish) return <Navigate to="/board" replace />;
  const others = Object.entries(ways).filter(([id]) => id !== wish.way);
  return (
    <Page title="Three other ways">
      <Heading sub={wish.title}>Three other ways</Heading>
      <Split>
        <div className="rows">
          {others.map(([id, w]) => (
            <section key={id} className="flex flex-col items-start gap-2 py-4">
              <h2 className="text-xl!">{w.title}</h2>
              <p className="soft"><strong className="text-(--ink)">You gain</strong> {w.gain}</p>
              <p className="soft"><strong className="text-(--ink)">It asks for</strong> {w.asks}</p>
              <button type="button" className="btn line min-h-12!" onClick={() => { change({ way: id, done: [] }); go(`/board/${wish.id}`); }}>Use this way</button>
            </section>
          ))}
        </div>
        <p className="small">These are written rules, not AI. Choosing one starts its three steps from the beginning.</p>
      </Split>
    </Page>
  );
}
