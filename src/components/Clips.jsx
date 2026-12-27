import { useState } from "react";
import { length } from "../lib/videos.js";
import Watch from "./Watch.jsx";

/** A short list of approved videos from one person. It ends, on purpose. */
export default function Clips({ clips }) {
  const [watch, setWatch] = useState(null);
  return (
    <>
      <ul className="rows">
        {clips.map((v) => (
          <li key={v.id} className="flex items-center gap-4 py-3.5">
            <span className="min-w-0 flex-1">
              <span className="block font-bold break-words">{v.title}</span>
              <span className="small">{v.channel}, {length(v.seconds)}</span>
            </span>
            <button type="button" className="chip" aria-label={`Watch ${v.title}`} onClick={() => setWatch(v)}>Watch</button>
          </li>
        ))}
      </ul>
      {watch && <Watch video={watch} onClose={() => setWatch(null)} />}
    </>
  );
}
