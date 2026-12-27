// A video's cover picture. Our server fetches it, so YouTube does not see who is looking before they press play.
export async function GET(request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!/^[\w-]{11}$/.test(id)) return new Response("Not a video", { status: 400 });
  const res = await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  if (!res?.ok || !res.headers.get("content-type")?.startsWith("image/")) return new Response("No picture", { status: 404, headers: { "cache-control": "public, s-maxage=3600" } });
  return new Response(res.body, { headers: { "content-type": "image/jpeg", "x-content-type-options": "nosniff", "cache-control": "public, max-age=86400, s-maxage=604800" } });
}
