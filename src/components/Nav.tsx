"use client";

import { BookOpen, Feather, Heart, MessageCircle, Shuffle, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { KEYS, useLocal, type ReadingLogItem } from "@/lib/store";

const LINKS = [
  { href: "/books", label: "Read", icon: BookOpen, match: ["/books", "/read"] },
  { href: "/feelings", label: "Heart", icon: Heart, match: ["/feelings"] },
  { href: "/ask", label: "Ask", icon: MessageCircle, match: ["/ask"] },
  { href: "/journal", label: "Journal", icon: Feather, match: ["/journal"] },
  { href: "/rhythm", label: "Rhythm", icon: Sun, match: ["/rhythm"] },
];

export default function Nav() {
  const path = usePathname();
  const [log, , ready] = useLocal<ReadingLogItem[]>(KEYS.log, []);
  const last = ready ? log[0] : undefined;
  // From any other tab, Read returns to the passage you just left.
  // While a chapter is open, Read opens the library so you can pick another.
  const readingNow = path.startsWith("/read");
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-void/70 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:px-6">
        <Link href="/" className="mr-auto flex items-center gap-2.5" aria-label="Home">
          <Mark />
          <span className="hidden font-display text-xl tracking-tight sm:inline">Bible EQ</span>
        </Link>

        <nav className="flex items-center gap-0.5">
          {LINKS.map(({ href, label, icon: Icon, match }) => {
            const active = match.some((m) => path.startsWith(m));
            const to = href === "/books" && !readingNow && last ? last.href : href;
            const title = href === "/books" && !readingNow && last ? `Continue ${last.reference}` : label;
            return (
              <Link
                key={href}
                href={to}
                title={title}
                prefetch={to.startsWith("/read") ? false : undefined}
                className={`group flex items-center gap-2 rounded-full px-3 py-2 transition ${
                  active ? "bg-white/[0.07] text-ink" : "text-muted hover:text-ink"
                }`}
              >
                <Icon size={17} strokeWidth={1.5} />
                <span className="label hidden !text-inherit lg:inline">{label}</span>
              </Link>
            );
          })}
        </nav>

        <Link
          href="/random"
          prefetch={false}
          title="Open at random"
          className="ml-1 flex items-center gap-2 rounded-full bg-ink px-3.5 py-2 text-void transition hover:bg-gold"
        >
          <Shuffle size={16} strokeWidth={1.75} />
          <span className="label hidden !text-void sm:inline">Open</span>
        </Link>
      </div>
    </header>
  );
}

/** A small halo with a cross of light. */
export function Mark({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <defs>
        <radialGradient id="mark-g" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#fff4df" />
          <stop offset="45%" stopColor="#f0c37a" />
          <stop offset="100%" stopColor="#ff5b26" />
        </radialGradient>
      </defs>
      <circle cx="12" cy="12" r="10.25" stroke="url(#mark-g)" strokeWidth="1.2" opacity="0.75" />
      <path d="M12 4.5v15M7.5 9.5h9" stroke="url(#mark-g)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
