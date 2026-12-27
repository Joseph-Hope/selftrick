import { useState } from "react";
import { useSearchParams } from "react-router";
import { useStore } from "../lib/store.jsx";
import { isLong, length } from "../lib/videos.js";
import Cover from "./Cover.jsx";
import { Bar, Choice } from "./ui.jsx";
import Watch from "./Watch.jsx";

/** Short or long videos. The choice is kept in the address, so it follows the person from the list into a course. */
export function useForm() {
  const [at, setAt] = useSearchParams();
  const long = at.get("form") === "long";
  const pick = (x) => setAt(x ? { form: "long" } : {}, { replace: true });
  return [long, <Choice key="form" label="How do you want to learn?" options={[[false, "Short, under 4 min"], [true, "Long"]]} value={long} onPick={pick} />];
}

/** One person's approved videos as a course, with progress. It ends, on purpose. */
export default function Clips({ clips: all, ask = true }) {
  const [wanted, choice] = useForm();
  const both = all.some(isLong) && !all.every(isLong);
  const long = both ? wanted : all.every(isLong);
  const clips = all.filter((v) => isLong(v) === long);
  const { s, set } = useStore();
  const [watch, setWatch] = useState(null);
  const at = clips.filter((v) => s.seen.includes(v.id)).length;
  const next = clips.find((v) => !s.seen.includes(v.id));
  return (
    <div className="flex flex-col gap-4">
      {both && choice}
      <div className="flex flex-col gap-2">
        <p role="status" className="font-bold">{at} of {clips.length} watched</p>
        <Bar at={at} of={clips.length} />
      </div>
      {next ? <button type="button" className="btn sm:w-fit sm:px-12" onClick={() => setWatch(next)}>{at ? "Continue" : "Start"}</button> : <p className="soft">You finished this course.</p>}
      <ol className="rows">
        {clips.map((v) => {
          const seen = s.seen.includes(v.id);
          return (
            <li key={v.id} className="flex items-start gap-4 py-3.5">
              <span className="relative block aspect-video w-32 shrink-0 overflow-hidden rounded-xl bg-(--card) sm:w-44"><Cover id={v.id} className="size-full" /></span>
              <span className="flex min-w-0 flex-1 flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-4"><span className="min-w-0 sm:flex-1">
                <span className="block font-bold break-words">{v.title}</span>
                <span className="small">{length(v.seconds)}{seen && ", watched"}{s.notes[`video:${v.id}`]?.text && ", with a note"}</span>
              </span>
              <button type="button" className="chip" aria-label={`${seen ? "Watch again" : "Watch"}: ${v.title}`} onClick={() => setWatch(v)}>{seen ? "Again" : "Watch"}</button></span>
            </li>
          );
        })}
      </ol>
      {watch && all.includes(watch) && <Watch note={ask} video={watch} onClose={() => setWatch(null)} onDone={() => set((x) => (x.seen.includes(watch.id) ? x : { ...x, seen: [...x.seen, watch.id] }))} />}
    </div>
  );
}
