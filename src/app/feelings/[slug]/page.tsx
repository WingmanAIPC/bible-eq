import { ArrowLeft, ArrowUpRight, Flame, Footprints, MessageCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getRefText } from "@/lib/bible";
import { getFeeling } from "@/lib/feelings";
import CrisisNote from "@/components/CrisisNote";

// Rendered on first visit, then cached (avoids fetching ~80 passages at build time).
export const revalidate = 2592000;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const f = getFeeling((await params).slug);
  return { title: f ? `${f.word} · Bible EQ` : "Bible EQ" };
}

export default async function FeelingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const f = getFeeling(slug);
  if (!f) notFound();
  const [story, ...verses] = await Promise.all([getRefText(f.story.ref), ...f.verses.map((v) => getRefText(v))]);

  return (
    <div className="relative mx-auto max-w-3xl pt-8">
      {/* colored light behind the title */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-80 w-[36rem] max-w-full -translate-x-1/2 rounded-full opacity-25 blur-[100px]"
        style={{ background: f.hue }}
      />

      <Link href="/feelings" className="inline-grid h-9 w-9 place-items-center rounded-full border border-line text-muted hover:text-ink" aria-label="Back">
        <ArrowLeft size={16} />
      </Link>

      <header className="mt-6 text-center">
        <p className="label">When I feel</p>
        <h1 className="mt-3 font-display text-7xl leading-none sm:text-9xl">{f.word}</h1>
        <p className="mx-auto mt-6 max-w-lg font-serif text-2xl italic leading-snug text-ink/80">{f.truth}</p>
      </header>

      {/* What God says */}
      <section className="mt-16 space-y-3">
        {verses.map(
          (v, i) =>
            v && (
              <Link
                key={v.label}
                href={v.href}
                className="rise group block rounded-3xl border border-line bg-surface p-6 transition hover:border-line-strong sm:p-8"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <p className="font-serif text-xl leading-relaxed sm:text-2xl">{v.text || "Tap to read."}</p>
                <p className="mt-4 flex items-center gap-1 font-mono text-[0.7rem] uppercase tracking-[0.14em]" style={{ color: f.hue }}>
                  {v.label}
                  <ArrowUpRight size={12} className="opacity-0 transition group-hover:opacity-100" />
                </p>
              </Link>
            ),
        )}
      </section>

      {/* A story */}
      <Link
        href={story?.href ?? "#"}
        className="group relative mt-12 block overflow-hidden rounded-3xl p-7 sm:p-10"
        style={{ background: `linear-gradient(150deg, ${f.hue}38 0%, #141416 55%, #0d0d10 100%)` }}
      >
        <p className="label">A story · {story?.label}</p>
        <h2 className="mt-3 font-display text-4xl sm:text-5xl">{f.story.title}</h2>
        <p className="mt-5 max-w-xl font-serif text-xl leading-relaxed text-ink/85">{f.story.summary}</p>
        <span className="mt-8 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 font-mono text-[0.68rem] uppercase tracking-widest text-void">
          Read it <ArrowUpRight size={13} />
        </span>
      </Link>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <section className="rounded-3xl border border-line bg-surface p-7">
          <Footprints size={20} strokeWidth={1.4} style={{ color: f.hue }} />
          <p className="mt-4 font-serif text-xl leading-relaxed">{f.practice}</p>
        </section>
        <section className="rounded-3xl bg-bone p-7 text-void">
          <Flame size={20} strokeWidth={1.4} className="text-ember" />
          <p className="mt-4 font-serif text-xl italic leading-relaxed">{f.prayer}</p>
        </section>
      </div>

      <Link
        href={`/ask?q=${encodeURIComponent(`I'm feeling ${f.label}. Can you help me see this through Scripture?`)}`}
        className="mt-3 flex items-center justify-between rounded-3xl border border-line p-6 transition hover:border-line-strong"
      >
        <span className="font-display text-2xl">
          Talk it <i>through</i>
        </span>
        <MessageCircle size={20} strokeWidth={1.4} className="text-muted" />
      </Link>

      <CrisisNote />
    </div>
  );
}
