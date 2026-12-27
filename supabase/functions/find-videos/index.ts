import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { choose, details, playable, wanted } from "./choose.js";
import { topics } from "./topics.js";

const LIMIT = 60; // searches in one run. YouTube's free limit is 100 a day.
const answer = (body: unknown, status = 200) => Response.json(body, { status });

// Anyone may call this address. It takes no input, and it does its work at most once in 20 hours.
Deno.serve(async () => {
  const key = Deno.env.get("YOUTUBE_API_KEY");
  if (!key) return answer({ state: "no key yet" });
  const secrets = Deno.env.get("SUPABASE_SECRET_KEYS");
  const secret = (secrets && JSON.parse(secrets).default) ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const db = createClient(Deno.env.get("SUPABASE_URL")!, secret, { auth: { persistSession: false } });

  const youtube = async (what: string, params: Record<string, string>) => {
    const res = await fetch(`https://www.googleapis.com/youtube/v3/${what}?${new URLSearchParams(params)}`, { headers: { "x-goog-api-key": key } });
    if (!res.ok) throw new Error(`YouTube ${what} answered ${res.status}: ${(await res.json().catch(() => null))?.error?.errors?.[0]?.reason ?? ""}`);
    return (await res.json()).items ?? [];
  };
  const look = (ids: string[]) => (ids.length ? youtube("videos", { part: "snippet,contentDetails,status,statistics", id: ids.join(","), maxResults: "50" }) : []);

  try {
    await look(["jNQXAC9IVRw"]); // a cheap call first, so a wrong key does not use up today's run
    const claim = await db.rpc("claim_finder_run");
    if (claim.error) throw claim.error;
    if (!claim.data) return answer({ state: "already ran today" });

    const { data: rows, error } = await db.from("videos").select("id, path, lesson, status, checked_at");
    if (error) throw error;

    // Read older details again, and drop videos that were removed or can no longer be shown.
    const old = rows.filter((r) => Date.parse(r.checked_at) < Date.now() - 20 * 864e5).map((r) => r.id);
    for (let i = 0; i < old.length; i += 50) {
      const ids = old.slice(i, i + 50);
      const alive = (await look(ids)).filter(playable);
      for (const v of alive) await db.from("videos").update({ ...details(v), checked_at: new Date().toISOString() }).eq("id", v.id);
      const gone = ids.filter((id) => !alive.some((v: { id: string }) => v.id === id));
      if (gone.length) await db.from("videos").delete().in("id", gone);
    }

    const known = new Set(rows.map((r) => r.id));
    let found = 0;
    for (const [topic, room] of wanted(topics, rows).slice(0, LIMIT)) {
      const hits = await youtube("search", { part: "id", type: "video", q: topics[topic as keyof typeof topics], maxResults: "25", safeSearch: "strict", videoEmbeddable: "true", relevanceLanguage: "en" });
      const picks = choose(await look(hits.map((h: { id: { videoId: string } }) => h.id.videoId)), known, room);
      if (!picks.length) continue;
      const [path, lesson] = topic.split(":");
      const { error } = await db.from("videos").insert(picks.map((v) => ({ ...details(v), path, lesson: Number(lesson) })));
      if (error) throw error;
      picks.forEach((v) => known.add(v.id));
      found += picks.length;
    }
    return answer({ state: "done", found });
  } catch (e) {
    console.error(e);
    return answer({ state: "failed" }, 500); // the reason stays in the function's log
  }
});
