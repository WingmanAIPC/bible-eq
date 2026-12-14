import { C, RAMP, SP, cellAt, ch, clamp, ease, glory, ihash, smooth, vnoise, type Transition } from "./core";

const STAR = ch("*");
const PLUS = ch("+");

/** Columns slide down at their own pace and smear into streaks, uncovering the next scene above. */
export function melt(): Transition {
  let delay = new Float32Array(0);
  return {
    name: "melt",
    dur: 2.7,
    begin(_A, _B, g) {
      delay = new Float32Array(g.cols);
      for (let c = 0; c < g.cols; c++) delay[c] = 0.6 * vnoise(c * 0.08, 3.7) + 0.3 * ihash(c, 11);
    },
    draw(out, A, B, _p, e, g) {
      const { cols, rows } = g;
      const acc = rows * 1.1; // rows per second²
      out.clear();
      for (let c = 0; c < cols; c++) {
        const te = Math.max(0, e - (delay[c] ?? 0));
        const off = 0.5 * acc * te * te;
        const vel = acc * te;
        const trail = Math.min(10, vel * 0.09);
        const stretch = vel > 5;
        let tc = 0;
        let tl = 0;
        let left = 0;
        for (let r = rows - 1; r >= 0; r--) {
          const i = r * cols + c;
          const sr = Math.floor(r - off);
          if (sr >= 0) {
            const j = sr * cols + c;
            if (A.s[j] && A.a[j] > 0.05) {
              out.copy(i, A, j);
              if (stretch && A.s[j] !== SP.TRACE) {
                out.s[i] = SP.BAR;
                out.g[i] = Math.min(4, Math.round(A.a[j] * 4));
              }
              tc = A.c[j];
              tl = out.s[i] === SP.BAR ? out.g[i] : 2;
              left = trail;
              continue;
            }
          }
          if (left >= 1) {
            out.set(i, SP.BAR, Math.max(0, tl - 1), tc, 0.15 + 0.6 * (left / Math.max(1, trail)));
            left -= 1;
            continue;
          }
          if (sr < 0 && B.s[i]) {
            out.copy(i, B, i);
            out.a[i] *= smooth(0, 6, off - r);
          }
        }
      }
    },
  };
}

/** A ragged front sweeps across; behind it the old scene scrambles into the new. */
export function decode(): Transition {
  return {
    name: "decode",
    dur: 1.8,
    draw(out, A, B, p, _e, g, k) {
      const band = 0.16;
      const front = -band + p * (1 + 2 * band);
      out.clear();
      for (let i = 0; i < g.n; i++) {
        const c = g.col[i];
        const r = g.row[i];
        const key = (c / g.cols) * 0.8 + (r / g.rows) * 0.2 + (ihash(c, r, 5) - 0.5) * 0.08;
        if (key < front - band) {
          if (B.s[i]) out.copy(i, B, i);
        } else if (key > front) {
          if (A.s[i]) out.copy(i, A, i);
        } else {
          const z = (front - key) / band; // 0 at the leading edge, 1 behind it
          const h = ihash(c, r, k.frame);
          if (h > 0.85 - z * 0.3 && B.s[i]) {
            out.copy(i, B, i);
            continue;
          }
          if (h < 0.3) continue;
          const glyph = RAMP.glitch[(ihash(c, r, k.frame + 7) * RAMP.glitch.length) | 0];
          out.set(i, SP.CHAR, glyph, h > 0.75 ? C.white : z < 0.5 ? k.accentA : k.accentB, 0.5 + 0.5 * h);
        }
      }
    },
  };
}

/** A ring of light opens from the centre, pushing the old scene outward. */
export function bloom(): Transition {
  return {
    name: "bloom",
    dur: 2.1,
    draw(out, A, B, p, _e, g) {
      const R = ease(p) * (Math.sqrt(g.aspect * g.aspect + 1) + 0.25);
      const band = 0.1 + 0.06 * Math.sin(p * Math.PI);
      const wave = Math.sin(p * Math.PI);
      out.clear();
      for (let i = 0; i < g.n; i++) {
        const x = g.X[i];
        const y = g.Y[i];
        const d = Math.sqrt(x * x + y * y);
        if (d < R - band) {
          if (B.s[i]) out.copy(i, B, i);
          continue;
        }
        if (d < R) {
          const z = 1 - (R - d) / band; // 1 at the outer edge
          const v = z * (0.6 + 0.4 * ihash(g.col[i], g.row[i], 3));
          out.set(i, SP.CHAR, RAMP.light[Math.min(9, 4 + ((v * 6) | 0))], glory((1 - z) * 0.45), 0.4 + 0.6 * v);
          continue;
        }
        const push = 0.08 * Math.exp(-((d - R) * (d - R)) / 0.02) * wave;
        const s = d > 1e-4 ? (d - push) / d : 1;
        const j = cellAt(g, x * s, y * s);
        if (j >= 0 && A.s[j]) {
          out.copy(i, A, j);
          out.a[i] = Math.min(1, out.a[i] * (1 + (push / 0.08) * 0.8));
        }
      }
    },
  };
}

/** Rows tear sideways, colours swap, blocks of noise; the picture underneath changes. */
export function glitch(): Transition {
  return {
    name: "glitch",
    dur: 1.4,
    draw(out, A, B, p, e, g) {
      const src = p < 0.5 ? A : B;
      const amp = Math.sin(p * Math.PI);
      const slice = Math.floor(e * 15);
      const { cols, rows } = g;
      const scan = Math.floor(((e * 1.7) % 1) * rows);
      out.clear();
      for (let r = 0; r < rows; r++) {
        const bandId = Math.floor(r / 3);
        const tear = ihash(bandId, slice, 2) > 1 - 0.6 * amp;
        const shift = tear ? Math.round((ihash(bandId, slice, 3) - 0.5) * 30 * amp) : 0;
        const swap = ihash(r >> 1, slice, 4) > 1 - 0.3 * amp;
        const hue = ihash(r, slice, 6) > 0.5 ? C.nPink : C.nBlue;
        for (let c = 0; c < cols; c++) {
          const i = r * cols + c;
          const sc = c - shift;
          if (sc >= 0 && sc < cols) {
            const j = r * cols + sc;
            if (src.s[j]) {
              out.copy(i, src, j);
              if (swap) out.c[i] = hue;
            }
          }
          if (ihash(c >> 2, r >> 1, slice) > 1 - 0.07 * amp)
            out.set(i, SP.BLOCK, (ihash(c, r, slice) * 7) | 0, ihash(c, r, slice + 1) > 0.5 ? C.white : hue, 0.85);
          else if (r === scan && ihash(c, slice, 9) > 0.3) out.set(i, SP.BAR, 1, C.white, 0.1 + 0.4 * amp);
        }
      }
    },
  };
}

const MAXP = 1400;

/** The lit cells lift off and fly, in arcs, to become the next picture. */
export function morph(): Transition {
  let m = 0;
  const x0 = new Float32Array(MAXP);
  const y0 = new Float32Array(MAXP);
  const x1 = new Float32Array(MAXP);
  const y1 = new Float32Array(MAXP);
  const del = new Float32Array(MAXP);
  const curl = new Float32Array(MAXP);
  const sA = new Uint8Array(MAXP);
  const gA = new Uint8Array(MAXP);
  const cA = new Uint8Array(MAXP);
  const sB = new Uint8Array(MAXP);
  const gB = new Uint8Array(MAXP);
  const cB = new Uint8Array(MAXP);
  return {
    name: "morph",
    dur: 2.8,
    begin(A, B, g) {
      const la: number[] = [];
      const lb: number[] = [];
      // only the figures fly: skip faint cells and background dots
      for (let i = 0; i < g.n; i++) {
        if (A.lit(i, 0.38) && A.s[i] !== SP.DOT) la.push(i);
        if (B.lit(i, 0.38) && B.s[i] !== SP.DOT) lb.push(i);
      }
      m = 0;
      if (!la.length || !lb.length) return;
      m = Math.min(MAXP, Math.max(la.length, lb.length));
      const angle = (i: number) => Math.atan2(g.Y[i], g.X[i]);
      la.sort((a, b) => angle(a) - angle(b));
      lb.sort((a, b) => angle(a) - angle(b));
      for (let j = 0; j < m; j++) {
        const a = la[Math.floor((j * la.length) / m)];
        const b = lb[Math.floor((j * lb.length) / m)];
        x0[j] = g.col[a];
        y0[j] = g.row[a];
        x1[j] = g.col[b];
        y1[j] = g.row[b];
        sA[j] = A.s[a] === SP.TRACE ? SP.BLOCK : A.s[a];
        gA[j] = A.s[a] === SP.TRACE ? 3 : A.g[a];
        cA[j] = A.c[a];
        sB[j] = B.s[b];
        gB[j] = B.g[b];
        cB[j] = B.c[b];
        del[j] = Math.min(0.3, Math.hypot(g.X[a], g.Y[a]) * 0.16) + ihash(j, 1, 9) * 0.08;
        curl[j] = (ihash(j, 2, 9) - 0.5) * 0.7 + 0.35;
      }
    },
    draw(out, A, B, p, _e, g, k) {
      out.clear();
      for (let i = 0; i < g.n; i++) {
        const h = ihash(g.col[i], g.row[i], 9);
        if (B.s[i] && p > 0.62 + 0.3 * h) out.copy(i, B, i);
        else if (A.s[i] && p < 0.3 * h) out.copy(i, A, i);
      }
      for (let j = 0; j < m; j++) {
        const u = clamp((p - del[j]) / 0.6);
        const ue = ease(u);
        const mx = (x0[j] + x1[j]) / 2 - (y1[j] - y0[j]) * curl[j];
        const my = (y0[j] + y1[j]) / 2 + (x1[j] - x0[j]) * curl[j];
        const w0 = (1 - ue) * (1 - ue);
        const w1 = 2 * (1 - ue) * ue;
        const w2 = ue * ue;
        const c = Math.round(w0 * x0[j] + w1 * mx + w2 * x1[j]);
        const r = Math.round(w0 * y0[j] + w1 * my + w2 * y1[j]);
        if (c < 0 || r < 0 || c >= g.cols || r >= g.rows) continue;
        const i = r * g.cols + c;
        if (u >= 1) {
          if (!out.s[i]) out.set(i, sB[j], gB[j], cB[j], 1);
        } else if (u < 0.1) out.set(i, sA[j], gA[j], cA[j], 1);
        else if (u > 0.9) out.set(i, sB[j], gB[j], cB[j], 1);
        else out.set(i, SP.BLOCK, 2 + (j % 3), j % 4 ? (u < 0.5 ? k.accentA : k.accentB) : C.white, 0.9);
      }
    },
  };
}

/** Each cell flips on its own moment, with a spark as it turns. */
export function dissolve(dur = 2): Transition {
  return {
    name: "dissolve",
    dur,
    draw(out, A, B, p, _e, g) {
      out.clear();
      const q = p * 1.2 - 0.1;
      for (let i = 0; i < g.n; i++) {
        const c = g.col[i];
        const r = g.row[i];
        const th = 0.7 * ihash(c, r, 21) + 0.3 * vnoise(c * 0.12, r * 0.12);
        if (q > th + 0.08) {
          if (B.s[i]) out.copy(i, B, i);
        } else if (q > th) {
          if (A.s[i] || B.s[i] || ihash(c, r, 22) > 0.7) {
            const z = (q - th) / 0.08;
            out.set(i, SP.CHAR, z < 0.5 ? STAR : PLUS, C.white, 1 - z * 0.5);
          }
        } else if (A.s[i]) out.copy(i, A, i);
      }
    },
  };
}
