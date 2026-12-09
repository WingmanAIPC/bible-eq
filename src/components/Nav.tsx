"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/random", label: "Open at random" },
  { href: "/books", label: "Read" },
  { href: "/feelings", label: "Help for…" },
  { href: "/ask", label: "Ask" },
  { href: "/journal", label: "Journal" },
  { href: "/rhythm", label: "Daily rhythm" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2 font-serif text-lg font-semibold">
          <LampIcon />
          Bible EQ
        </Link>
        <nav className="no-scrollbar -mr-4 flex flex-1 items-center gap-1 overflow-x-auto pr-4 sm:justify-end">
          {LINKS.map((l) => {
            const active =
              l.href === "/books" ? path.startsWith("/read") || path.startsWith("/books") : path.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                prefetch={l.href === "/random" ? false : undefined}
                className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition ${
                  l.href === "/random"
                    ? "bg-gold text-paper hover:opacity-90"
                    : active
                      ? "bg-gold-soft text-ink"
                      : "text-muted hover:bg-gold-soft/60 hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

function LampIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden className="text-gold">
      <path
        d="M4 15c0-2 2-3.5 5-3.5h6.5c2.5 0 4.5-1 5.5-2.5-.3 3.5-2.8 6-6.5 6H9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path d="M4 15c0 1.7 1.5 3 4 3h6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M6 11.5c-.6-1.6.4-3.4 1.4-4.5.2 1.2 1.2 1.6 1.2 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
