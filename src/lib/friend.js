import { useEffect, useRef, useState } from "react";
import { getClient } from "./account.jsx";

// Two people in one room. They only pass small messages to each other: a name, a task and the time left.
// Nothing is stored. The room's id is a long random one, and the link is the only way in.
const BEAT = 8000;
const GONE = 25000;

export const isRoom = (id) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id ?? "");
/** The room sits after the #, so it never reaches a web server's records. */
export const roomLink = (room) => `${location.origin}/join#${room}`;
const text = (x, max) => (typeof x === "string" ? x.trim().slice(0, max) : "");

/** Read a message from the other person. Never trust its shape. */
export function readNote(x) {
  if (!x || !text(x.id, 60) || !["here", "done", "left"].includes(x.is)) return null;
  const left = Number(x.left);
  return { id: text(x.id, 60), is: x.is, name: text(x.name, 30) || "Your friend", task: text(x.task, 120), host: x.host === true, hello: x.hello === true, left: Number.isFinite(left) ? Math.min(3600, Math.max(0, left)) : 0 };
}

/** The other person in `focus.room`: { is: "waiting" | "here" | "done" | "left" | "offline", name, task }. */
export function useFriend(focus, onTime) {
  const [friend, setFriend] = useState(null);
  const [joined, setJoined] = useState(true);
  const [now, setNow] = useState(Date.now());
  const send = useRef(() => {});
  const latest = useRef({});
  latest.current = { focus, onTime };
  const room = focus?.room;

  useEffect(() => {
    if (!room) return;
    const id = latest.current.focus.me; // kept with the session, so a reload is still the same person
    let channel, beat, closed;
    let known = null;
    let end = "left";
    const say = (is, hello) => {
      const f = latest.current.focus ?? {};
      return channel?.send({ type: "broadcast", event: "note", payload: { id, is, hello, name: f.name, task: f.task, host: !f.guest, left: Math.max(0, Math.round((f.end - Date.now()) / 1000)) } });
    };
    send.current = (is) => (end = is);
    const hear = ({ payload }) => {
      const note = readNote(payload);
      if (!note) return;
      // Someone else with the link does not push out the person who is already here.
      if (known && known.id !== note.id && known.is === "here" && Date.now() - known.at < GONE) return;
      known = { ...note, at: Date.now() };
      setFriend(known);
      const f = latest.current.focus;
      if (f?.guest && !f.synced && note.host && note.is === "here") latest.current.onTime(note.left);
      if (note.hello) say("here");
    };
    getClient()
      .then((db) => {
        if (closed) return;
        channel = db.channel(`together:${room}`).on("broadcast", { event: "note" }, hear);
        channel.subscribe((status) => {
          setJoined(status === "SUBSCRIBED");
          if (status === "SUBSCRIBED") say("here", true);
        });
        beat = setInterval(() => {
          setNow(Date.now());
          say("here");
        }, BEAT);
      })
      .catch(() => setJoined(false));
    return () => {
      closed = true;
      clearInterval(beat);
      if (channel) Promise.resolve(say(end)).finally(() => getClient().then((db) => db.removeChannel(channel)));
    };
  }, [room]);

  if (!room) return { friend: null, close: () => {} };
  const quiet = friend && now - friend.at > GONE;
  const is = !joined ? "offline" : !friend ? "waiting" : friend.is === "here" && quiet ? "left" : friend.is;
  return { friend: { name: "Your friend", task: "", ...friend, is }, close: (how) => send.current(how) };
}
