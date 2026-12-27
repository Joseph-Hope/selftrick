import { useState } from "react";
import { useAccount } from "../lib/account.jsx";
import { useStore } from "../lib/store.jsx";
import { report } from "../lib/videos.js";

const reasons = [["unsafe", "Wrong or unsafe"], ["upsetting", "Upsetting"], ["unfit", "Does not fit here"]];

/** Report a video. It goes away for this person at once, and for everyone if they are signed in. */
export default function Report({ video }) {
  const { set } = useStore();
  const { user } = useAccount();
  const [open, setOpen] = useState(false);
  const [say, setSay] = useState("");
  const send = async (why) => {
    let said = "Thank you. You will not see this video again.";
    try {
      if (user) {
        await report(video.id, why);
        said += " It will be checked.";
      }
    } catch {
      said += " The report itself could not be sent.";
    }
    setSay(said);
    // A moment to read the answer. Then the video leaves the lists, and this window with it.
    setTimeout(() => set((x) => (x.hidden.includes(video.id) ? x : { ...x, hidden: [...x.hidden, video.id] })), 2500);
  };
  return (
    <div className="mt-4">
      <p role="status" className={say ? "font-semibold" : "sr-only"}>{say}</p>
      {!say && !open && <button type="button" className="link" onClick={() => setOpen(true)}>Report this video</button>}
      {!say && open && (
        <fieldset>
          <legend className="pb-2 font-bold">What is wrong with it?</legend>
          <div className="flex flex-wrap gap-2">
            {reasons.map(([id, text]) => <button key={id} type="button" className="chip" onClick={() => send(id)}>{text}</button>)}
          </div>
          {!user && <p className="small mt-2">You are not signed in, so it will only be hidden for you.</p>}
        </fieldset>
      )}
    </div>
  );
}
