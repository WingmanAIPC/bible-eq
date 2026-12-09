import Link from "next/link";
import { getRefText } from "@/lib/bible";
import { DAILY_VERSES, FEELINGS } from "@/lib/feelings";
import HomeProgress from "@/components/HomeProgress";
import PassageSearch from "@/components/PassageSearch";

export const revalidate = 3600;

export default async function Home() {
  const day = Math.floor(Date.now() / 86_400_000);
  const votd = await getRefText(DAILY_VERSES[day % DAILY_VERSES.length]);

  return (
    <div className="space-y-10">
      {/* Open at random */}
      <section className="relative overflow-hidden rounded-3xl border border-line bg-card px-6 py-12 text-center sm:px-12 sm:py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">Your word is a lamp to my feet</p>
        <h1 className="mx-auto mt-3 max-w-2xl font-serif text-4xl font-semibold leading-tight sm:text-5xl">
          Feeling lost? Open the Bible and start reading.
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-muted">
          Like flipping open your study Bible to a random page—then dig in with notes, background, cross-references, and
          ways to live it out.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/random"
            prefetch={false}
            className="rounded-full bg-gold px-7 py-3.5 text-base font-medium text-paper shadow-sm transition hover:opacity-90"
          >
            Open my Bible
          </Link>
          <Link href="/random?t=OT" prefetch={false} className="rounded-full border border-line px-4 py-3 text-sm hover:border-gold">
            Old Testament
          </Link>
          <Link href="/random?t=NT" prefetch={false} className="rounded-full border border-line px-4 py-3 text-sm hover:border-gold">
            New Testament
          </Link>
        </div>
        <div className="mx-auto mt-8 max-w-md text-left">
          <PassageSearch />
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* Verse of the day */}
        {votd && (
          <section className="rounded-2xl border border-line bg-card p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted">Today&apos;s verse</p>
            <blockquote className="mt-3 font-serif text-xl leading-relaxed">{votd.text}</blockquote>
            <div className="mt-4 flex items-center justify-between">
              <Link href={votd.href} className="font-medium text-gold hover:underline">
                {votd.label} →
              </Link>
              <span className="text-xs text-muted">Read it in context</span>
            </div>
          </section>
        )}
        <HomeProgress />
      </div>

      {/* Feelings */}
      <section>
        <h2 className="font-serif text-2xl font-semibold">Right now I feel…</h2>
        <p className="mt-1 text-sm text-muted">Scripture, a Bible story, and one small step for where you are today.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {FEELINGS.map((f) => (
            <Link
              key={f.slug}
              href={`/feelings/${f.slug}`}
              className="rounded-full border border-line bg-card px-4 py-2 text-sm transition hover:border-gold hover:bg-gold-soft"
            >
              {f.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Tools */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Tool href="/rhythm#plan" title="New here? Start here" body="A 21-day path through the whole story of the Bible, from Genesis to Revelation." />
        <Tool href="/ask" title="Ask anything" body="Questions about God, the Bible, or your life—answered from Scripture, honestly." />
        <Tool href="/journal" title="Journal" body="Your reflections, prayers, and saved verses in one place. Private to this device." />
      </section>
    </div>
  );
}

function Tool({ href, title, body }: { href: string; title: string; body: string }) {
  return (
    <Link href={href} className="group rounded-2xl border border-line bg-card p-5 transition hover:border-gold">
      <h3 className="font-serif text-lg font-semibold group-hover:text-gold">{title}</h3>
      <p className="mt-1 text-sm text-muted">{body}</p>
    </Link>
  );
}
