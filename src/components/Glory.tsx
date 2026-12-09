"use client";

import { useEffect, useRef } from "react";

const RAMP = " .:-=+*#%@";

// Light falls off from white-gold at the core, to ember, to a cold heavenly blue.
const STOPS: [number, [number, number, number]][] = [
  [0, [255, 247, 230]],
  [0.22, [240, 195, 122]],
  [0.5, [255, 91, 38]],
  [0.95, [74, 116, 255]],
];

function colorAt(r: number): [number, number, number] {
  for (let i = 1; i < STOPS.length; i++) {
    const [p1, c1] = STOPS[i];
    const [p0, c0] = STOPS[i - 1];
    if (r <= p1) {
      const k = (r - p0) / (p1 - p0);
      return [c0[0] + (c1[0] - c0[0]) * k, c0[1] + (c1[1] - c0[1]) * k, c0[2] + (c1[2] - c0[2]) * k];
    }
  }
  return STOPS[STOPS.length - 1][1];
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

interface Props {
  className?: string;
  /** character size in px */
  cell?: number;
  /** draw beams of light in the shape of a cross */
  cross?: boolean;
  /** overall brightness multiplier */
  strength?: number;
}

/** A radiant light rendered as animated ASCII characters. */
export default function Glory({ className = "", cell = 12, cross = true, strength = 1 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0,
      h = 0,
      cols = 0,
      rows = 0,
      raf = 0,
      last = 0,
      visible = true;
    const cw = cell * 0.62;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / cw);
      rows = Math.ceil(h / cell);
      ctx.font = `${cell}px ${getComputedStyle(canvas).fontFamily}`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      draw(performance.now());
    };

    const draw = (time: number) => {
      const t = time / 1000;
      ctx.clearRect(0, 0, w, h);
      const s = Math.min(w, h) / 2;
      const cx = w / 2;
      const cy = h / 2;
      const tick = Math.floor(t * 1.5);

      for (let row = 0; row < rows; row++) {
        const py = row * cell + cell / 2;
        const y = (py - cy) / s;
        for (let col = 0; col < cols; col++) {
          const px = col * cw + cw / 2;
          const x = (px - cx) / s;
          const r = Math.hypot(x, y);
          const a = Math.atan2(y, x);

          let v = Math.exp(-r * r * 2.6) * 0.9; // core glow
          const rays =
            Math.pow(Math.abs(Math.cos(a * 9 + t * 0.06)), 40) * 0.55 +
            Math.pow(Math.abs(Math.cos(a * 23 - t * 0.09)), 70) * 0.35;
          v += rays * Math.exp(-r * 1.05);

          if (cross) {
            const vertical = Math.exp(-(x * x) / 0.0018) * smooth(-0.78, -0.62, y) * (1 - smooth(0.82, 1.0, y));
            const horizontal = Math.exp(-((y + 0.24) * (y + 0.24)) / 0.0018) * (1 - smooth(0.36, 0.5, Math.abs(x)));
            v += Math.max(vertical, horizontal) * 0.95 * Math.exp(-r * 0.5);
          }

          // slow shimmer
          const n = 0.5 + 0.5 * Math.sin(x * 14 + t * 1.2) * Math.sin(y * 11 - t * 0.8 + Math.sin(x * 3 + t * 0.4));
          v *= 0.6 + 0.4 * n;

          // drifting dust
          const hash = Math.abs(Math.sin(col * 12.9898 + row * 78.233 + tick * 3.17) * 43758.5453) % 1;
          if (hash > 0.993) v += 0.3 * Math.exp(-r * 0.7);

          v = Math.min(1, v * strength);
          if (v < 0.05) continue;

          const [cr, cg, cb] = colorAt(Math.min(1, r * 0.95));
          ctx.fillStyle = `rgba(${cr | 0},${cg | 0},${cb | 0},${(0.18 + 0.82 * v).toFixed(2)})`;
          ctx.fillText(RAMP[Math.min(RAMP.length - 1, Math.floor(v * RAMP.length))], px, py);
        }
      }
    };

    const loop = (time: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || time - last < 45) return;
      last = time;
      draw(time);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);
    document.fonts?.ready.then(resize);
    resize();
    if (!reduce) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [cell, cross, strength]);

  return <canvas ref={ref} aria-hidden className={`font-mono ${className}`} />;
}
