"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { KEYS, useLocal, type ReadingLogItem } from "@/lib/store";

const PREVIEW = 8;

function chapterPath(href: string) {
  return href.split(/[?#]/)[0];
}

function when(iso: string) {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return "Earlier";
  const start = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((start(new Date()) - start(then)) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return then.toLocaleDateString(undefined, { weekday: "long" });
  return then.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

/**
 * Where you've been in the Word.
 * `library` is the section on the Read tab. `inline` is a short row while a chapter is open.
 */
export default function ReadingHistory({
  variant = "library",
  current,
}: {
  variant?: "library" | "inline";
  /** Chapter path to leave out, because it's already on screen. */
  current?: string;
}) {
  const [log, , ready] = useLocal<ReadingLogItem[]>(KEYS.log, []);
  const [open, setOpen] = useState(false);

  if (!ready) return null;

  const items = current ? log.filter((item) => chapterPath(item.href) !== current) : log;
  if (items.length === 0) return null;

  if (variant === "inline") {
    const recent = items.slice(0, 6);
    return (
      <div className="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-2">
        <span className="label mr-1">Earlier</span>
        {recent.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            prefetch={false}
            className="rounded-full border border-line px-3 py-1 font-serif text-base text-muted transition hover:border-line-strong hover:text-ink"
          >
            {item.reference}
          </Link>
        ))}
      </div>
    );
  }

  const [last, ...earlier] = items;
  const shown = open ? earlier : earlier.slice(0, PREVIEW);

  return (
    <section className="mx-auto mt-12 max-w-xl text-left">
      <Link
        href={last.href}
        prefetch={false}
        className="group flex items-center justify-between gap-4 rounded-3xl border border-line bg-surface px-6 py-5 transition hover:border-line-strong"
      >
        <span>
          <span className="label">
            Continue <span className="!text-faint">· {when(last.date)}</span>
          </span>
          <span className="mt-1 block font-display text-4xl leading-tight">{last.reference}</span>
        </span>
        <ArrowUpRight size={18} className="shrink-0 text-muted transition group-hover:text-gold" />
      </Link>

      {earlier.length > 0 ? (
        <div className="mt-5">
          <p className="label">Earlier</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {shown.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                title={when(item.date)}
                className="rounded-full border border-line px-3.5 py-1.5 font-serif text-lg leading-none text-ink/90 transition hover:border-line-strong hover:text-gold"
              >
                {item.reference}
              </Link>
            ))}
            {earlier.length > PREVIEW ? (
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="label rounded-full px-3 py-1.5 transition hover:!text-ink"
              >
                {open ? "Less" : `${earlier.length - PREVIEW} more`}
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
