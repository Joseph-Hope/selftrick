import { useEffect, useState } from "react";
import { Navigate } from "react-router";
import { Heading, Page } from "../components/ui.jsx";
import { greats } from "../content/greats.js";
import { useAccount } from "../lib/account.jsx";
import { courseTotals } from "../lib/videos.js";

const say = (n) => n ?? "fewer than 5";

/** For admins: how many people use each course. Never who. */
export default function Totals() {
  const { ready, admin } = useAccount();
  const [totals, setTotals] = useState(null);
  const [wrong, setWrong] = useState(false);
  useEffect(() => {
    if (admin) courseTotals().then(setTotals).catch(() => setWrong(true));
  }, [admin]);
  if (ready && admin === false) return <Navigate to="/you" replace />;
  const list = (totals?.courses ?? []).filter((c) => greats[c.path.slice(3)]);
  return (
    <Page title="Totals">
      <Heading sub="How many people use each course. You never see who, or anyone’s notes. Numbers below 5 are hidden, because they could point at one person.">Totals</Heading>
      {wrong && <p role="alert" className="font-semibold">The totals could not be loaded. Check your connection and open this page again.</p>}
      {!totals && !wrong && <p role="status" className="soft">One moment</p>}
      {totals && (
        <>
          <p className="text-[1.0625rem]"><strong>{totals.people}</strong> {totals.people === 1 ? "person has" : "people have"} progress saved in an account. People without an account are not counted.</p>
          {!list.length && <p className="soft">Courses show here once you approve a video.</p>}
          <ul className="rows">
            {list.map((c) => (
              <li key={c.path} className="py-3.5">
                <span className="block font-bold">{greats[c.path.slice(3)].name}</span>
                <span className="small">Started: {say(c.started)}. Finished: {say(c.finished)}.</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </Page>
  );
}
