import { getRefText } from "@/lib/bible";

/** GET /api/passage?ref=Psalm%2034:17-18 → { label, href, text } from the public-domain text. */
export async function GET(req: Request) {
  const ref = (new URL(req.url).searchParams.get("ref") ?? "").slice(0, 60);
  const r = await getRefText(ref);
  if (!r) return Response.json(null, { status: 404 });
  const verses = r.verses.slice(0, 8);
  const text = verses.map((v) => v.text).join(" ") + (r.verses.length > verses.length ? " …" : "");
  return Response.json(
    { label: r.label, href: r.href, text },
    { headers: { "Cache-Control": "public, max-age=86400, s-maxage=2592000" } },
  );
}
