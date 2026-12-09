"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { findBook } from "@/lib/books";
import { parseRef, refHref } from "@/lib/refs";

/** Type "Romans 8", "psalm 23", or "John 3:16" and go there. */
export default function PassageSearch() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [err, setErr] = useState("");

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const text = q.trim();
    if (!text) return;
    const ref = parseRef(text);
    if (ref) return router.push(refHref(ref));
    const book = findBook(text);
    if (book) return router.push(`/read/${book.slug}/1`);
    setErr("Try something like “Romans 8” or “John 3:16”.");
  };

  return (
    <form onSubmit={go}>
      <div className="flex gap-2">
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setErr("");
          }}
          placeholder="Go to a passage — e.g. Psalm 23, Romans 8:28"
          className="flex-1 rounded-xl border border-line bg-card px-4 py-2.5 outline-none focus:border-gold"
        />
        <button className="rounded-xl bg-ink px-4 text-sm text-paper">Go</button>
      </div>
      {err && <p className="mt-1 text-xs text-muted">{err}</p>}
    </form>
  );
}
