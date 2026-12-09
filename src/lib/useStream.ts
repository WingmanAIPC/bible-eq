"use client";

import { useCallback, useRef, useState } from "react";

/** POSTs to /api/ai and streams the plain-text response into state. */
export function useAIStream() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const run = useCallback(async (payload: unknown, onDone?: (full: string) => void) => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    setText("");
    setLoading(true);
    let full = "";
    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ac.signal,
      });
      if (!res.body) throw new Error(await res.text());
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        setText(full);
      }
      if (!res.ok && !full) full = "⚠️ Something went wrong.";
    } catch (e) {
      if ((e as Error).name !== "AbortError") full += "\n\n⚠️ Connection lost. Try again.";
    } finally {
      setText(full);
      setLoading(false);
      if (!ac.signal.aborted) onDone?.(full);
    }
  }, []);

  const stop = useCallback(() => abortRef.current?.abort(), []);
  return { text, loading, run, stop, setText };
}
