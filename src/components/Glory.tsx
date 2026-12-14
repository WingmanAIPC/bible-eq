"use client";

import { useEffect, useRef } from "react";
import { SP, ihash, makeGrid, type Field, type Grid } from "./glory/core";
import { Painter } from "./glory/paint";
import { Reel } from "./glory/reel";
import { EXITS, META, REEL, SCENES, type SceneId } from "./glory/scenes";
import { dissolve } from "./glory/transitions";

interface Props {
  className?: string;
  /** scenes to play, in order; a single scene simply keeps playing */
  scenes?: SceneId[];
  /** rows of cells down the canvas */
  rows?: number;
  /** overall brightness multiplier */
  strength?: number;
  /** show the scene number, title, verse and progress (default: when there is more than one scene) */
  hud?: boolean;
  /** show the verse over the bottom right of the scene (default true); turn off when the page shows it instead */
  caption?: boolean;
  /** called with the scene's index each time a new scene takes the screen */
  onScene?: (index: number) => void;
}

const FRAME_MS = 1000 / 30;
const pad2 = (n: number) => String(n).padStart(2, "0");
/** The verse as plain text, without its italic marker. */
export const plainWords = (w: string) => w.replace(" | ", " ");

/** Sacred scenes drawn in animated ASCII and halftone light, each handing over to the next. */
export default function Glory({ className = "", scenes = REEL, rows = 44, strength = 1, hud, caption = true, onScene }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const wordsRef = useRef<HTMLParagraphElement>(null);
  const refRef = useRef<HTMLParagraphElement>(null);
  const barsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const key = scenes.join(",");
  const showHud = hud ?? scenes.length > 1;
  const first = META[scenes[0]];
  const onSceneRef = useRef(onScene);
  onSceneRef.current = onScene;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ids = key.split(",") as SceneId[];
    const hudOn = hud ?? ids.length > 1;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let painter: Painter;
    try {
      painter = new Painter(canvas);
    } catch {
      return;
    }
    painter.strength = strength;
    const reel = new Reel(
      ids.map((id) => SCENES[id]()),
      ids.map((id) => EXITS[id]()),
      reduce ? undefined : dissolve(1.4),
    );

    const timers = new Map<HTMLElement, number>();
    reel.onShow = (i) => {
      onSceneRef.current?.(i);
      if (!hudOn) return;
      const m = META[ids[i]];
      if (numRef.current) numRef.current.textContent = pad2(i + 1);
      scramble(titleRef.current, m.title, timers);
      scramble(wordsRef.current, plainWords(m.words), timers);
      scramble(refRef.current, m.ref, timers);
    };

    let grid: Grid | null = null;
    let raf = 0;
    let lastPaint = 0;
    let visible = true;
    const lens = { x: 0, y: 0, on: false, amt: 0 };

    const paint = (dt: number) => {
      if (!grid) return;
      const f = reel.step(dt);
      lens.amt += ((lens.on ? 1 : 0) - lens.amt) * 0.12;
      if (lens.amt > 0.02) applyLens(f, grid, lens.x, lens.y, lens.amt, reel.accent());
      painter.paint(f, grid);
      if (hudOn) {
        const { index, progress } = reel.showing();
        barsRef.current.forEach((b, i) => {
          if (b) b.style.transform = `scaleX(${i < index ? 1 : i === index ? progress : 0})`;
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 4 || rect.height < 4) return;
      grid = makeGrid(rect.width, rect.height, Math.min(window.devicePixelRatio || 1, 2), rows);
      painter.layout(grid, getComputedStyle(canvas).fontFamily);
      reel.resize(grid);
      paint(0);
    };

    let held = false; // dev only: lets a script step frames by hand
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || held) {
        lastPaint = now;
        return;
      }
      if (now - lastPaint < FRAME_MS - 2) return;
      const dt = lastPaint ? Math.min(0.1, (now - lastPaint) / 1000) : 0;
      lastPaint = now;
      paint(dt);
    };

    // the pointer carries a small light of its own
    const move = (e: PointerEvent) => {
      if (!grid) return;
      const rect = canvas.getBoundingClientRect();
      lens.x = (e.clientX - rect.left - grid.ox) / grid.cell;
      lens.y = (e.clientY - rect.top - grid.oy) / grid.cell;
      lens.on = e.pointerType === "mouse";
    };
    const leave = () => {
      lens.on = false;
    };
    wrap.addEventListener("pointermove", move);
    wrap.addEventListener("pointerleave", leave);

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    document.fonts?.ready.then(() => {
      if (!grid) return;
      painter.layout(grid, getComputedStyle(canvas).fontFamily);
      paint(0);
    });
    resize();
    if (!reduce) raf = requestAnimationFrame(loop);

    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __glory?: unknown }).__glory = {
        reel,
        go: (i: number) => reel.go(i),
        hold: (on: boolean) => (held = on),
        tick: (dt: number, frames = 1) => {
          for (let i = 0; i < frames; i++) paint(dt);
        },
      };
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      wrap.removeEventListener("pointermove", move);
      wrap.removeEventListener("pointerleave", leave);
      timers.forEach((id) => clearInterval(id));
    };
  }, [key, rows, strength, hud]);

  return (
    <div ref={wrapRef} aria-hidden className={`relative ${className}`}>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full font-mono" />
      {showHud && (
        <div className="pointer-events-none absolute inset-0 select-none">
          <div className="absolute left-4 top-3 flex items-baseline gap-2 sm:left-6">
            <span ref={numRef} className="label tabular-nums !text-ink/80">
              01
            </span>
            <span className="label !text-faint">/ {pad2(scenes.length)}</span>
            <span ref={titleRef} className="label ml-1 !text-ink/60">
              {first.title}
            </span>
          </div>
          <div className="absolute right-4 top-[1.15rem] flex gap-1 sm:right-6">
            {scenes.map((id, i) => (
              <span key={id} className="relative block h-px w-4 overflow-hidden bg-white/15 sm:w-6">
                <span
                  ref={(el) => {
                    barsRef.current[i] = el;
                  }}
                  className="absolute inset-0 origin-left bg-ink/70"
                  style={{ transform: "scaleX(0)" }}
                />
              </span>
            ))}
          </div>
          {caption && (
          /* a soft shadow behind the words so they read over the brighter scenes */
          <div className="absolute bottom-0 right-0 hidden max-w-[46%] bg-[radial-gradient(ellipse_at_100%_100%,rgb(8_8_10/0.9),rgb(8_8_10/0.6)_45%,transparent_72%)] pb-3 pl-20 pr-4 pt-10 text-right [text-shadow:0_0_12px_rgb(8_8_10),0_0_3px_rgb(8_8_10)] sm:block sm:pr-6">
            <p ref={wordsRef} className="font-display text-lg italic leading-snug text-ink/70">
              {plainWords(first.words)}
            </p>
            <p ref={refRef} className="label mt-1">
              {first.ref}
            </p>
          </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Brighten what is under the pointer and reveal the grid where it is dark. */
function applyLens(f: Field, g: Grid, lx: number, ly: number, amt: number, accent: number) {
  const R = Math.max(4, g.rows * 0.14);
  const c0 = Math.max(0, Math.floor(lx - R));
  const c1 = Math.min(g.cols - 1, Math.ceil(lx + R));
  const r0 = Math.max(0, Math.floor(ly - R));
  const r1 = Math.min(g.rows - 1, Math.ceil(ly + R));
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      const dx = c + 0.5 - lx;
      const dy = r + 0.5 - ly;
      const d = Math.sqrt(dx * dx + dy * dy) / R;
      if (d >= 1) continue;
      const k = (1 - d) * (1 - d) * amt;
      const i = r * g.cols + c;
      if (f.s[i] && f.a[i] > 0.04) f.a[i] = Math.min(1, f.a[i] + k * 0.7);
      else if (ihash(c, r, 77) > 0.45) f.set(i, SP.DOT, k > 0.5 ? 1 : 0, accent, k * 0.75);
    }
  }
}

const NOISE = "#%&@$*+=<>/\\|01";

/** Swap text in with a short decode flicker. */
function scramble(el: HTMLElement | null, text: string, timers: Map<HTMLElement, number>) {
  if (!el) return;
  const prev = timers.get(el);
  if (prev) clearInterval(prev);
  let f = 0;
  const total = 16;
  const id = window.setInterval(() => {
    f++;
    const n = Math.floor((f / total) * text.length);
    el.textContent = text.slice(0, n) + text.slice(n).replace(/\S/g, () => NOISE[(Math.random() * NOISE.length) | 0]);
    if (f >= total) {
      clearInterval(id);
      timers.delete(el);
      el.textContent = text;
    }
  }, 30);
  timers.set(el, id);
}
