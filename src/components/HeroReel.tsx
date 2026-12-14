"use client";

import Link from "next/link";
import { useState } from "react";
import Glory from "./Glory";
import { META, REEL } from "./glory/scenes";

/** The landing reel, with the verse of whichever scene is showing set as the headline beneath it. */
export default function HeroReel() {
  const [i, setI] = useState(0);
  const m = META[REEL[i]];
  const [lead, tail] = m.words.split(" | ");

  return (
    <>
      <Link href="/random" prefetch={false} aria-label="Open the Bible at random" className="group relative block w-full">
        <Glory
          caption={false}
          onScene={setI}
          className="h-[46vh] min-h-[300px] w-full transition-[filter] duration-700 [mask-image:linear-gradient(to_bottom,black_82%,transparent)] group-hover:brightness-125"
        />
      </Link>
      {/* the verse changes with the scene; the key restarts the rise so each one arrives fresh */}
      <div className="mt-10 flex min-h-[8.5rem] flex-col items-center px-4 sm:mt-12 sm:min-h-[10.5rem]">
        <p key={`r${i}`} className="label rise !text-[0.72rem] !text-ink/70">
          {m.ref}
        </p>
        <h1
          key={`h${i}`}
          className="rise mt-4 max-w-4xl text-balance text-center font-display text-[2.4rem] leading-[1.02] sm:text-6xl"
          style={{ animationDelay: "80ms" }}
        >
          {lead}{" "}
          {tail &&<span className="block italic text-muted">{tail}</span>}
        </h1>
      </div>
    </>
  );
}
