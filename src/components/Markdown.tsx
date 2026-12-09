"use client";

import Link from "next/link";
import ReactMarkdown from "react-markdown";
import { linkifyRefs } from "@/lib/refs";

/** Renders AI notes; every Scripture reference becomes a link into the reader. */
export default function Markdown({ text, streaming }: { text: string; streaming?: boolean }) {
  return (
    <div className={`prose-notes ${streaming ? "cursor-blink" : ""}`}>
      <ReactMarkdown
        components={{
          a: ({ href = "", children }) =>
            href.startsWith("/") ? (
              <Link href={href}>{children}</Link>
            ) : (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            ),
        }}
      >
        {linkifyRefs(text)}
      </ReactMarkdown>
    </div>
  );
}
