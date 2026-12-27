import { Navigate, useParams } from "react-router";
import Clips from "../components/Clips.jsx";
import { Heading, Page } from "../components/ui.jsx";
import { greats } from "../content/greats.js";
import { useClips } from "../lib/videos.js";

export default function Great() {
  const { id } = useParams();
  const clips = useClips();
  const g = Object.hasOwn(greats, id) ? greats[id] : null;
  if (!g) return <Navigate to="/paths" replace />;
  if (g.to) return <Navigate to={g.to} replace />;
  const mine = clips?.filter((v) => v.path === `by-${id}`);
  return (
    <Page title={`Learn from ${g.name}`}>
      <Heading sub={g.line}>{g.name}</Heading>
      {!mine ? <p role="status" className="soft">One moment</p> : mine.length ? <Clips clips={mine} /> : <p className="soft">No videos here yet.</p>}
      <p className="small">These are their opinions, not advice from Selftrick. Some of these people also sell courses or investments, so check before you pay for anything. Selftrick is not linked to or endorsed by them.</p>
    </Page>
  );
}
