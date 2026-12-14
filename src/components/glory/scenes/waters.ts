import { C, RAMP, SP, ch, clamp, fbm, ihash, smooth, type Scene } from "../core";

const H = 0.2; // the waterline
const MOON = { x: 0, y: -0.52, r: 0.2 };

const bump = (x: number, c: number, w: number) => Math.exp(-((x - c) * (x - c)) / (w * w));
/** How far the near pastures rise above the waterline: two rounded hills framing the moon's path. */
const nearH = (x: number) => 0.03 + 0.34 * bump(x, -1.65, 0.8) + 0.28 * bump(x, 1.85, 0.7) + 0.012 * Math.sin(x * 7.1 + 1.3);
/** The far ridge behind them, dipping low under the moon. */
const farH = (x: number) =>
  0.12 + 0.24 * bump(x, -1.0, 0.75) + 0.2 * bump(x, 1.1, 0.7) + 0.2 * bump(x, 2.7, 0.6) + 0.18 * bump(x, -2.7, 0.6) + 0.01 * Math.sin(x * 9.3);

const TILDE = ch("~");
const DASH = ch("-");
const EQ = ch("=");
const DOT = ch(".");
const PLUS = ch("+");
const SPARK = ch("*");
const BAR = ch("|");
const LEAN_R = ch("/");
const LEAN_L = ch("\\");

/** Night over still water: a moon and its broken path of light, green pastures mirrored in the water. */
export function waters(): Scene {
  return {
    id: "waters",
    title: "Still waters",
    words: "He leadeth me | beside the still waters",
    ref: "Psalm 23:2",
    hold: 9,
    accent: C.pale,
    draw(f, t, g) {
      const { X, Y, n, col, row } = g;
      const unit = 1 / g.S;
      const glint = Math.floor(t * 4);
      const bottom = g.cy / g.S;
      const k = Math.min(1.8, Math.max(1, 2.2 / g.aspect)); // squeeze the shore in on narrow screens
      for (let i = 0; i < n; i++) {
        const x = X[i];
        const y = Y[i];
        const cc = col[i];
        const rr = row[i];

        // reeds in the near corners, leaning in the breeze
        const edge = g.aspect - Math.abs(x);
        if (edge < 0.55 && ihash(cc, 41) > 0.55) {
          const tall = 0.12 + 0.3 * ihash(cc, 42) * (1 - edge / 0.55);
          const top = bottom - tall;
          if (y > top) {
            const sway = Math.sin(t * 1.3 + cc * 0.7);
            const tip = y - top < 1.5 * unit;
            const glyph = tip ? (sway > 0.3 ? LEAN_R : sway < -0.3 ? LEAN_L : BAR) : BAR;
            f.set(i, SP.CHAR, glyph, tip ? C.mint : C.pasture, tip ? 0.85 : 0.7);
            continue;
          }
        }

        if (y < H) {
          const d = H - y; // height above the water
          const nh = nearH(x * k);
          if (d < nh) {
            // the near pastures, silvered along the top by the moon
            const into = nh - d;
            if (into < unit) {
              f.set(i, SP.BLOCK, 5, C.mint, 0.95);
              continue;
            }
            if (into < 2 * unit) {
              f.set(i, SP.BLOCK, 4, C.pasture, 0.9);
              continue;
            }
            const tex = fbm(x * 5 + 7, y * 9);
            const v = 0.62 + 0.4 * (tex - 0.5) - into * 1.1;
            f.set(i, SP.BLOCK, Math.max(1, Math.min(4, Math.round(v * 5))), v > 0.45 ? C.pasture : C.pastureDim, 0.9);
            continue;
          }
          const fh = farH(x * k);
          if (d < fh) {
            // the far ridge, dimmer
            const into = fh - d;
            if (into < unit) {
              f.set(i, SP.BLOCK, 3, C.pasture, 0.75);
              continue;
            }
            const tex = fbm(x * 4 + 2, y * 8 + 5);
            const v = 0.45 + 0.3 * (tex - 0.5) - into * 1.0;
            if (v < 0.12) continue;
            f.set(i, SP.BLOCK, Math.max(1, Math.min(3, Math.round(v * 4))), C.pastureDim, 0.9);
            continue;
          }

          // the sky
          const mx = x - MOON.x;
          const my = y - MOON.y;
          const md = Math.sqrt(mx * mx + my * my);
          if (md < MOON.r + unit * 0.5) {
            // a halftone moon: squares shrink at the limb and over the darker seas
            const cover = clamp((MOON.r - md) * g.S + 0.5);
            const sea = smooth(0.5, 0.66, fbm(mx * 7 + 3.1, my * 7 + 1.7));
            const lvl = Math.round(cover * (6 - 2 * sea));
            if (lvl > 0) f.set(i, SP.BLOCK, lvl, sea > 0.5 ? C.pale : C.moon, 0.95);
            continue;
          }
          const halo = Math.exp(-(md - MOON.r) * 4.5) * 0.6;
          if (halo < 0.25 && ihash(cc, rr, 2) > 0.982) {
            const tw = 0.5 + 0.5 * Math.sin(t * (1.5 + ihash(cc, rr, 3) * 2) + cc);
            f.set(i, SP.CHAR, tw > 0.8 ? PLUS : DOT, C.pale, 0.2 + 0.7 * tw);
            continue;
          }
          const w = Math.max(0, fbm(x * 1.1 - t * 0.025, y * 7 + 3) - 0.56) * 2.6;
          const dusk = Math.exp(-(d - fh) * 5) * 0.2; // the last light low over the ridge
          const v = halo + w * 0.5 + dusk;
          if (v < 0.05) continue;
          if (w * 0.5 > halo) f.set(i, SP.CHAR, DASH, C.skyDim, 0.3 + 0.6 * Math.min(1, w));
          else f.set(i, SP.CHAR, RAMP.soft[Math.min(6, (v * 9) | 0)], v > 0.35 ? C.pale : C.sky, 0.25 + 0.75 * v);
          continue;
        }

        // the water
        const dd = y - H;
        const near = 1 / (dd + 0.06);
        const rip = Math.sin(x * (2.2 + near * 1.1) + t * 1.1 + Math.sin(x * 1.7 + t * 0.6) * 1.4 + rr * 2.3);
        const wob = 0.02 * Math.sin(dd * 35 - t * 2.2) * (0.3 + dd) + 0.012 * Math.sin(dd * 61 + t * 3.1);
        const ax = Math.abs(x - MOON.x - wob);
        const wr = 0.08 + 0.42 * dd;
        const refl = (1 - smooth(wr * 0.25, wr, ax)) * (0.45 + 0.55 * Math.max(0, rip)) * (1 - dd * 0.25);
        if (refl < 0.2 && ihash(cc, rr, glint) > 0.995) {
          f.set(i, SP.CHAR, SPARK, C.pale, 0.85);
          continue;
        }
        if (refl > 0.55) {
          f.set(i, SP.CHAR, EQ, C.moon, 0.45 + 0.55 * Math.min(1, refl));
          continue;
        }
        if (refl > 0.3) {
          f.set(i, SP.CHAR, TILDE, C.pale, 0.35 + 0.65 * refl);
          continue;
        }

        // the shore hangs upside down in the water, broken by the ripples
        const m = dd * 1.1;
        const sx = (x + wob * 3) * k;
        const fade = 1 - smooth(0, 0.45, m);
        const rnh = nearH(sx);
        if (m < rnh && rip > -0.6) {
          const rim = rnh - m < unit;
          f.set(i, SP.CHAR, rip > 0.2 ? TILDE : DASH, rim ? C.mint : C.pasture, (rim ? 0.75 : 0.55) * (0.4 + 0.6 * fade));
          continue;
        }
        if (m < farH(sx) && rip > -0.6) {
          f.set(i, SP.CHAR, rip > 0.2 ? TILDE : DASH, C.pasture, 0.32 * (0.4 + 0.6 * fade));
          continue;
        }

        const sheen = Math.exp(-(ax * ax) / (wr * wr * 9)) * 0.45 * (0.6 + 0.4 * rip);
        const base = (0.22 + 0.16 * (0.5 + 0.5 * rip)) * (0.5 + 0.5 * smooth(0, 0.1, dd));
        if (sheen > base) f.set(i, SP.CHAR, TILDE, sheen > 0.3 ? C.pale : C.sky, 0.35 + sheen);
        else if (rip > -0.3) f.set(i, SP.CHAR, rip > 0.35 ? TILDE : DASH, dd > 0.25 ? C.sky : C.skyDim, 0.2 + base * 1.4);
      }
    },
  };
}
