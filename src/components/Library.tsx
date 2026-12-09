"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { BOOKS, SECTIONS, type Book } from "@/lib/books";
import { KEYS, useLocal, type ReadingLogItem } from "@/lib/store";

export default function Library() {
  const [open, setOpen] = useState<string | null>(null);
  const [log] = useLocal<ReadingLogItem[]>(KEYS.log, []);
  const read = new Set(log.map((l) => l.href));

  return (
    <div className="mt-16 grid gap-16 lg:grid-cols-2 lg:gap-10">
      {(["OT", "NT"] as const).map((t) => (
        <section key={t}>
          <h2 className="border-b border-line pb-3 font-display text-3xl">
            {t === "OT" ? "Old" : "New"} <i className="text-muted">Testament</i>
          </h2>
          {SECTIONS.filter((s) => BOOKS.some((b) => b.section === s && b.testament === t)).map((s) => (
            <div key={s} className="mt-8">
              <p className="label mb-2 !text-ember/80">{s}</p>
              <div className="flex flex-wrap gap-x-5 gap-y-1">
                {BOOKS.filter((b) => b.section === s && b.testament === t).map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setOpen((o) => (o === b.slug ? null : b.slug))}
                    className={`font-serif text-2xl transition ${open === b.slug ? "text-gold" : "text-ink/85 hover:text-ink"}`}
                  >
                    {b.name}
                    <sup className="ml-0.5 font-mono text-[0.5rem] text-faint">{b.chapters}</sup>
                  </button>
                ))}
              </div>
              {BOOKS.filter((b) => b.section === s && b.testament === t).map(
                (b) => open === b.slug && <BookPanel key={b.slug} book={b} read={read} />,
              )}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

function BookPanel({ book, read }: { book: Book; read: Set<string> }) {
  return (
    <div className="rise mt-4 rounded-3xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-4">
        <p className="font-serif text-lg italic text-muted">{book.theme}</p>
        <Link
          href={`/read/${book.slug}/1`}
          className="flex shrink-0 items-center gap-1 rounded-full bg-ink px-3 py-1.5 font-mono text-[0.65rem] uppercase tracking-widest text-void"
        >
          Begin <ArrowUpRight size={12} />
        </Link>
      </div>
      {book.chapters > 1 && (
        <div className="mt-4 flex flex-wrap gap-1">
          {Array.from({ length: book.chapters }, (_, i) => i + 1).map((n) => {
            const seen = read.has(`/read/${book.slug}/${n}`);
            return (
              <Link
                key={n}
                href={`/read/${book.slug}/${n}`}
                title={seen ? "Read" : undefined}
                className={`grid h-8 w-8 place-items-center rounded-full font-mono text-[0.7rem] transition ${
                  seen ? "bg-ember/15 text-ember" : "text-muted hover:bg-white/10 hover:text-ink"
                }`}
              >
                {n}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
