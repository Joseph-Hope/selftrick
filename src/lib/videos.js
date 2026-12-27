import { useEffect, useMemo, useState } from "react";
import { greatOf } from "../content/greats.js";
import { getClient } from "./account.jsx";
import { useStore } from "./store.jsx";

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const FIELDS = "id,path,lesson,title,channel,seconds,tall";

// Approved videos are the same for everyone, so this sends nothing about the person. It asks once per visit.
let asked;
const approved = () =>
  (asked ??= fetch(`${URL}/rest/v1/videos?select=${FIELDS}&status=eq.approved&order=added_at,id`, { headers: { apikey: KEY } })
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => []));

/** Every video people may see, without the ones this person reported, or null until they arrive. Everything works without them, so a failed request only means no videos. */
export function useApproved() {
  const { hidden } = useStore().s;
  const [videos, setVideos] = useState(URL ? null : []);
  useEffect(() => {
    if (!URL) return;
    let here = true;
    approved().then((v) => here && setVideos(v));
    return () => {
      here = false;
    };
  }, []);
  return useMemo(() => videos && videos.filter((v) => !hidden.includes(v.id)), [videos, hidden]);
}

/** Approved lesson videos by "path:lesson". */
export function useVideos() {
  const rows = useApproved();
  return useMemo(() => new Map((rows ?? []).filter((v) => !greatOf(v)).map((v) => [`${v.path}:${v.lesson}`, v])), [rows]);
}

/** Approved short videos from people, or null until they arrive. */
export function useClips() {
  const rows = useApproved();
  return useMemo(() => rows && rows.filter(greatOf), [rows]);
}

/** Under 4 minutes is short, as on YouTube. */
export const isLong = (v) => v.seconds >= 240;
export const length = (s) => (s < 60 ? "under a minute" : s < 5400 ? `${Math.round(s / 60)} min` : `${Math.round(s / 1800) / 2} hours`);

// For admins. The database refuses these for everyone else.
export async function waiting() {
  const db = await getClient();
  const { data, error } = await db.from("videos").select(`${FIELDS},status`).neq("status", "rejected").order("path").order("lesson");
  if (error) throw error;
  return data;
}
export async function decide(id, status) {
  const db = await getClient();
  const { data, error } = await db.from("videos").update({ status }).eq("id", id).select("id");
  if (error || !data.length) throw error ?? new Error("not allowed");
  asked = undefined;
}
/** Hides a video for everyone until an admin looks. Only for people who are signed in. */
export async function report(id, why) {
  const db = await getClient();
  const { error } = await db.rpc("report_video", { video_id: id, reason: why });
  if (error) throw error;
}
export async function reportCounts() {
  const db = await getClient();
  const { data, error } = await db.rpc("report_counts");
  if (error) throw error;
  return data;
}
/** The channels as { id: true or false }. */
export async function channels() {
  const db = await getClient();
  const { data, error } = await db.from("channels").select("id, active");
  if (error) throw error;
  return Object.fromEntries(data.map((c) => [c.id, c.active]));
}
export async function switchChannel(id, active) {
  const db = await getClient();
  const { data, error } = await db.from("channels").update({ active }).eq("id", id).select("id");
  if (error || !data.length) throw error ?? new Error("not allowed");
  asked = undefined;
}
export async function courseTotals() {
  const db = await getClient();
  const { data, error } = await db.rpc("course_totals");
  if (error) throw error;
  return data;
}
