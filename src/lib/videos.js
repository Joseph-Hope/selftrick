import { useEffect, useState } from "react";
import { getClient } from "./account.jsx";

const URL = import.meta.env.VITE_SUPABASE_URL;
const KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const FIELDS = "id,path,lesson,title,channel,seconds";

// Approved videos are the same for everyone, so this sends nothing about the person. It asks once per visit.
let asked;
const approved = () =>
  (asked ??= fetch(`${URL}/rest/v1/videos?select=${FIELDS}&status=eq.approved`, { headers: { apikey: KEY } })
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => [])
    .then((rows) => new Map(rows.map((v) => [`${v.path}:${v.lesson}`, v]))));

/** Approved videos by "path:lesson". Lessons work without them, so a failed request only means no videos. */
export function useVideos() {
  const [videos, setVideos] = useState(new Map());
  useEffect(() => {
    if (!URL) return;
    let here = true;
    approved().then((v) => here && setVideos(v));
    return () => {
      here = false;
    };
  }, []);
  return videos;
}

export const length = (s) => (s < 60 ? "under a minute" : `${Math.round(s / 60)} min`);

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
