import Link from "next/link";
import { FEELINGS } from "@/lib/feelings";
import CrisisNote from "@/components/CrisisNote";

export const metadata = { title: "Heart · Bible EQ" };

export default function FeelingsPage() {
  return (
    <div className="pt-10 sm:pt-16">
      <div className="text-center">
        <p className="label">Right now I feel</p>
        <h1 className="mt-3 font-display text-6xl sm:text-8xl">
          Bring it <i>here</i>
        </h1>
      </div>

      <div className="mt-14 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {FEELINGS.map((f, i) => (
          <Link
            key={f.slug}
            href={`/feelings/${f.slug}`}
            className="rise group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-3xl border border-line bg-surface p-5 transition hover:border-line-strong"
            style={{ animationDelay: `${i * 30}ms` }}
          >
            <div
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full opacity-30 blur-3xl transition duration-700 group-hover:opacity-60"
              style={{ background: f.hue }}
            />
            <span className="relative font-display text-3xl sm:text-4xl">{f.word}</span>
          </Link>
        ))}
        <Link
          href="/ask"
          className="flex aspect-[4/3] flex-col justify-end rounded-3xl border border-dashed border-line-strong p-5 text-muted transition hover:text-ink"
        >
          <span className="font-display text-3xl italic sm:text-4xl">Something else…</span>
        </Link>
      </div>

      <CrisisNote />
    </div>
  );
}
