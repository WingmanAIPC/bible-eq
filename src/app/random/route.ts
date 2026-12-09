import { NextResponse } from "next/server";
import { chapterHref, randomChapter } from "@/lib/books";

export const dynamic = "force-dynamic";

/** "Open my Bible to a random page." ?t=OT or ?t=NT narrows it. */
export function GET(req: Request) {
  const url = new URL(req.url);
  const t = url.searchParams.get("t");
  const { book, chapter } = randomChapter(t === "OT" || t === "NT" ? t : undefined);
  return NextResponse.redirect(new URL(chapterHref(book, chapter), url.origin), 307);
}
