import { useEffect, useRef } from "react";
import Note from "./Note.jsx";
import Report from "./Report.jsx";
import { Icon } from "./ui.jsx";

/** Plays one outside video. Nothing is loaded from YouTube until this opens. */
export default function Watch({ video, onClose, onDone, note }) {
  const box = useRef(null);
  useEffect(() => box.current.showModal(), []);
  return (
    <dialog ref={box} onClose={onClose} aria-labelledby="watch" className="paper w-full overflow-y-auto p-5 sm:max-w-3xl!">
      <div className="flex items-start justify-between gap-4">
        <h2 id="watch" className="text-lg! break-words">{video.title}</h2>
        <button type="button" aria-label="Close" onClick={() => box.current.close()} className="round size-11 shrink-0 border-[1.5px] border-(--edge)">
          <Icon name="close" size={18} />
        </button>
      </div>
      <iframe
        className={`mt-4 rounded-xl bg-black ${video.tall ? "mx-auto block aspect-[9/16] h-[min(62dvh,40rem)] max-w-full" : "aspect-video min-h-[200px] w-full"}`}
        src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`}
        title={video.title}
        allow="encrypted-media; picture-in-picture; fullscreen"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
      <p className="mt-3">
        By {video.channel}, on YouTube. <a className="font-bold underline underline-offset-4" href={`https://www.youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer">Open it there</a>
      </p>
      <p className="small mt-2">
        Selftrick did not make this video. Playing it means you accept <a className="underline" href="https://www.youtube.com/t/terms" target="_blank" rel="noreferrer">YouTube’s terms</a>, and <a className="underline" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google’s privacy policy</a> applies.
      </p>
      {video.seconds >= 1200 && note && <p className="small mt-2">You do not have to watch it all at once. Stop when you like and write where you stopped.</p>}
      {note && <div className="mt-4"><Note id={`video:${video.id}`} label={note === true ? undefined : note} /></div>}
      <button type="button" className="btn mt-4 w-full" onClick={() => { onDone?.(); box.current.close(); }}>{onDone ? "I watched it" : "Done"}</button>
      {note && <Report video={video} />}
    </dialog>
  );
}
