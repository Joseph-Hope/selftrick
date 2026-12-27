import { useState } from "react";
import { Link } from "react-router";
import { NoteBox } from "../components/Note.jsx";
import { Heading, Page } from "../components/ui.jsx";
import { greatOf, greats } from "../content/greats.js";
import { paths } from "../content/paths.js";
import { useStore } from "../lib/store.jsx";
import { useApproved } from "../lib/videos.js";

export default function Notes() {
  const { s } = useStore();
  const videos = useApproved();
  const [open, setOpen] = useState(null);
  const about = (id) => {
    const [kind, n] = id.split(":");
    if (kind !== "video") return { title: paths[kind]?.lessons[n]?.title ?? "A lesson", from: paths[kind]?.name };
    const v = videos?.find((x) => x.id === n);
    return { title: v?.title ?? "A video", from: v && (greats[greatOf(v)]?.name ?? paths[v.path]?.name) };
  };
  const notes = Object.entries(s.notes).filter(([, n]) => n.text.trim()).sort((a, b) => b[1].at.localeCompare(a[1].at));
  return (
    <Page title="My notes">
      <Heading sub={notes.length ? undefined : "Tap Note on a lesson, or write under a video. It will show here."}>My notes</Heading>
      <ul className="rows">
        {notes.map(([id, n]) => {
          const { title, from } = about(id);
          return (
            <li key={id} className="flex items-start gap-4 py-3.5">
              <span className="min-w-0 flex-1">
                <span className="block font-bold break-words">{title}</span>
                {from && <span className="small">{from}</span>}
                <span className="mt-1 block break-words whitespace-pre-wrap">{n.text}</span>
              </span>
              <button type="button" className="chip" aria-label={`Change my note on ${title}`} onClick={() => setOpen({ id, title })}>Change</button>
            </li>
          );
        })}
      </ul>
      {!notes.length && <Link to="/today" className="btn sm:w-fit sm:px-12">Go to today</Link>}
      {open && <NoteBox {...open} onClose={() => setOpen(null)} />}
    </Page>
  );
}
