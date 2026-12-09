import Link from "next/link";
import { getRefText } from "@/lib/bible";
import { DAILY_VERSES } from "@/lib/feelings";
import Glory from "@/components/Glory";
import HomeBento from "@/components/HomeBento";
import HeartBox from "@/components/HeartBox";

export const revalidate = 3600;

export default async function Home() {
  const day = Math.floor(Date.now() / 86_400_000);
  const votd = await getRefText(DAILY_VERSES[day % DAILY_VERSES.length]);

  return (
    <div className="space-y-20">
      {/* The light */}
      <section className="relative -mx-4 flex flex-col items-center sm:-mx-6">
        <Link href="/random" prefetch={false} aria-label="Open the Bible at random" className="group relative block w-full">
          <Glory className="h-[46vh] min-h-[300px] w-full transition-[filter] duration-700 group-hover:brightness-125" />
        </Link>
        <p className="label rise -mt-2">Psalm 119:105</p>
        <h1 className="rise mt-3 text-center font-display text-5xl leading-none sm:text-7xl" style={{ animationDelay: "80ms" }}>
          A lamp <span className="italic text-muted">to my feet</span>
        </h1>
        <div className="rise mt-9 flex items-center gap-2" style={{ animationDelay: "160ms" }}>
          <Link
            href="/random?t=OT"
            prefetch={false}
            className="label rounded-full border border-line px-4 py-3 transition hover:border-line-strong hover:!text-ink"
          >
            Old
          </Link>
          <Link
            href="/random"
            prefetch={false}
            className="rounded-full bg-ink px-8 py-3.5 font-display text-xl italic text-void shadow-[0_0_60px_-10px_rgba(255,140,60,0.6)] transition hover:bg-gold"
          >
            Open the Word
          </Link>
          <Link
            href="/random?t=NT"
            prefetch={false}
            className="label rounded-full border border-line px-4 py-3 transition hover:border-line-strong hover:!text-ink"
          >
            New
          </Link>
        </div>
        <div className="rise mt-12 flex w-full justify-center px-4 sm:px-6" style={{ animationDelay: "240ms" }}>
          <HeartBox />
        </div>
      </section>

      <HomeBento
        votd={votd ? { text: votd.text, label: votd.label, href: votd.href } : null}
      />

    </div>
  );
}
