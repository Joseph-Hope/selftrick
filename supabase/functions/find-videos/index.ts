import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import { choose, chooseFrom, details, official, playable, wanted, wantedFrom } from "./choose.js";
import { people } from "./people.js";
import { topics } from "./topics.js";

const LIMIT = 80; // searches in one run. YouTube's free limit is 100 a day.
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
  const look = (ids: string[]) => (ids.length ? youtube("videos", { part: "snippet,contentDetails,status,statistics,player", id: ids.join(","), maxResults: "50", maxWidth: "640", maxHeight: "640" }) : []);

  let found = 0;
  try {
    await look(["jNQXAC9IVRw"]); // a cheap call first, so a wrong key does not use up today's run
    const claim = await db.rpc("claim_finder_run");
    if (claim.error) throw claim.error;
    if (!claim.data) return answer({ state: "already ran today" });

    const { data: rows, error } = await db.from("videos").select("id, path, lesson, status, seconds, checked_at");
    if (error) throw error;

    const { data: on, error: unread } = await db.from("channels").select("id").eq("active", true);
    if (unread) throw unread;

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
    let left = LIMIT;
    const keep = async (picks: { id: string }[], path: string, lesson: number, status: string) => {
      if (!picks.length) return;
      const { error } = await db.from("videos").insert(picks.map((v) => ({ ...details(v), path, lesson, status })));
      if (error) throw error;
      picks.forEach((v) => known.add(v.id));
      found += picks.length;
    };
    const search = async (params: Record<string, string>) => {
      left--;
      const hits = await youtube("search", { part: "id", type: "video", maxResults: "25", safeSearch: "strict", videoEmbeddable: "true", relevanceLanguage: "en", ...params });
      return look(hits.map((h: { id: { videoId: string } }) => h.id.videoId));
    };

    const channels = new Map<string, { id: string } | undefined>(); // each channel is looked up once in a run
    for (const [id, form, room] of wantedFrom(on.map((c) => c.id).filter((id) => id in people), rows) as [string, string, number][]) {
      const person: any = people[id as keyof typeof people]; // each entry has its own mix of fields
      const about = { q: person.search, videoDuration: form === "short" ? "short" : (person.long ?? "long") };
      let more = room;
      const places: Record<string, string>[] = [...(person.ids ?? []).map((id: string) => ({ id })), ...(person.handles ?? []).map((forHandle: string) => ({ forHandle }))];
      for (const place of places) {
        if (more <= 0 || left <= 0) break;
        const name = place.id ?? place.forHandle;
        if (!channels.has(name)) {
          const [channel] = await youtube("channels", { part: "snippet,statistics", ...place });
          const ok = official(person, channel);
          if (!ok) console.warn(`Skipped a channel for ${id}: found "${channel?.snippet?.title}" with ${channel?.statistics?.subscriberCount} subscribers`);
          channels.set(name, ok ? channel : undefined);
        }
        const channel = channels.get(name);
        if (!channel) continue;
        const picks = chooseFrom(person, form, await search({ channelId: channel.id, ...about }), known, more);
        await keep(picks, `by-${id}`, 0, "approved");
        more -= picks.length;
      }
    }

    for (const [topic, room] of wanted(topics, rows)) {
      if (left <= 0) break;
      const picks = choose(await search({ q: topics[topic as keyof typeof topics] }), known, room);
      const [path, lesson] = topic.split(":");
      await keep(picks, path, Number(lesson), "suggested");
    }
    return answer({ state: "done", found });
  } catch (e) {
    if (/quotaExceeded|rateLimitExceeded/.test(String(e))) return answer({ state: "limit reached, more tomorrow", found });
    console.error(e);
    return answer({ state: "failed" }, 500); // the reason stays in the function's log
  }
});
