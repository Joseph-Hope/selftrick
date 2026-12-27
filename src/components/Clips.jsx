import { useState } from "react";
import { useStore } from "../lib/store.jsx";
import { length } from "../lib/videos.js";
import { Bar } from "./ui.jsx";
import Watch from "./Watch.jsx";

/** One person's approved videos as a short course, with progress. It ends, on purpose. */
export default function Clips({ clips }) {
  const { s, set } = useStore();
  const [watch, setWatch] = useState(null);
  const at = clips.filter((v) => s.seen.includes(v.id)).length;
  const next = clips.find((v) => !s.seen.includes(v.id));
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <p role="status" className="font-bold">{at} of {clips.length} watched</p>
        <Bar at={at} of={clips.length} />
      </div>
      {next ? <button type="button" className="btn sm:w-fit sm:px-12" onClick={() => setWatch(next)}>{at ? "Continue" : "Start"}</button> : <p className="soft">You finished this course.</p>}
      <ol className="rows">
        {clips.map((v) => {
          const seen = s.seen.includes(v.id);
          return (
            <li key={v.id} className="flex items-center gap-4 py-3.5">
              <span className="min-w-0 flex-1">
                <span className="block font-bold break-words">{v.title}</span>
                <span className="small">{length(v.seconds)}{seen && ", watched"}{s.notes[`video:${v.id}`]?.text && ", with a note"}</span>
              </span>
              <button type="button" className="chip" aria-label={`${seen ? "Watch again" : "Watch"}: ${v.title}`} onClick={() => setWatch(v)}>{seen ? "Again" : "Watch"}</button>
            </li>
          );
        })}
      </ol>
      {watch && <Watch note video={watch} onClose={() => setWatch(null)} onDone={() => set((x) => (x.seen.includes(watch.id) ? x : { ...x, seen: [...x.seen, watch.id] }))} />}
    </div>
  );
}
