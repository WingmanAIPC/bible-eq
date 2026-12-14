import { C, GLORY, RAMP, SP, cellAt, ch, clamp, ease, fbm, glory, ihash, smooth, vnoise, type Scene } from "../core";

const G0 = 0.66; // ground line
const DOOR = { x: -0.26, y: 0.38, r: 0.28 };
const SR = 0.31; // the stone
const SY = G0 - SR;
const ROLL = 0.84;
const rockTop = (x: number) =>
  G0 - 1.16 * Math.exp(-(((x + 0.14) / 1.15) ** 2)) - 0.035 * Math.sin(x * 6.3 + 0.4) - 0.02 * Math.sin(x * 15.7);

const DUST = 44;
const GRAVEL = [ch("."), ch(","), ch("."), ch("`")];
const UNDERLINE = ch("_");
const STAR = ch("+");
const SPECK = ch(".");
const SPARK = ch("*");

/** Dawn. The stone rolls away and light pours out of the empty tomb. */
export function tomb(): Scene {
  return {
    id: "tomb",
    title: "The empty tomb",
    words: "He is not here: | for he is risen",
    ref: "Matthew 28:6",
    hold: 10,
    accent: C.gold,
    draw(f, t, g) {
      const { X, Y, n, col, row } = g;
      const unit = 1 / g.S;
      const roll = ease(clamp((t - 1.3) / 2.8));
      const stoneX = DOOR.x + roll * ROLL;
      const phi = (roll * ROLL) / SR;
      const L = smooth(0.04, 0.85, roll) * (1 + 0.06 * Math.sin(t * 2.1));
      const flick = Math.floor(t * 6);

      for (let i = 0; i < n; i++) {
        const x = X[i];
        const y = Y[i];
        const cc = col[i];
        const rr = row[i];
        const dx = x - DOOR.x;
        const dy = y - DOOR.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        const ang = Math.atan2(dy, dx);
        const rays =
          (Math.pow(Math.abs(Math.cos(ang * 7 + t * 0.08)), 8) * 1.15 +
            Math.pow(Math.abs(Math.cos(ang * 16 - t * 0.13)), 24) * 0.7) *
          Math.exp(-d * 0.75);
        const core = Math.exp(-d * d * 10);
        const light = (core * 1.2 + rays) * L;

        // the stone, rolling: a bright disc with turning spokes, set apart by a dark seam
        const ox = x - stoneX;
        const oy = y - SY;
        const ds = Math.sqrt(ox * ox + oy * oy);
        if (ds < SR) {
          const sa = Math.atan2(oy, ox) - phi;
          const lit = Math.max(0, -ox / (ds + 1e-6)) * L;
          let hue: number = C.stoneHi;
          let lvl = 5;
          if (ds < 0.22 * SR || (ds > 0.3 * SR && Math.cos(sa * 5) > 0.6)) {
            hue = C.stone;
            lvl = 4;
          }
          if (ds > SR - 1.2 * unit) {
            hue = lit > 0.35 ? C.gold : C.bone;
            lvl = 6;
          } else if (lit > 0.6 && ds > 0.5 * SR) hue = C.gold;
          f.set(i, SP.BLOCK, lvl, hue, 1);
          continue;
        }
        if (ds < SR + 0.9 * unit && y < G0) continue;

        // the doorway
        if (d < DOOR.r) {
          if (L < 0.03) {
            if (ihash(cc, rr, 4) > 0.8) f.set(i, SP.DOT, 0, C.stoneDim, 0.5);
            continue;
          }
          const v = Math.min(1, (0.5 + 0.6 * core) * L + rays * 0.3);
          f.set(i, SP.CHAR, RAMP.light[Math.min(9, (v * 10) | 0)], glory((d / DOOR.r) * 0.3), 0.3 + 0.7 * v);
          continue;
        }
        if (d < DOOR.r + unit && y < G0) {
          f.set(i, SP.BLOCK, 5, L > 0.2 ? C.gold : C.stone, 0.6 + 0.4 * L);
          continue;
        }

        // the ground
        if (y >= G0) {
          if (y - G0 < unit) {
            f.set(i, SP.CHAR, UNDERLINE, light > 0.3 ? C.gold : C.stoneHi, 0.5 + 0.5 * Math.min(1, light));
            continue;
          }
          const lit = light * Math.exp(-(y - G0) * 3);
          if (lit > 0.3) {
            const v = Math.min(1, lit);
            f.set(i, SP.CHAR, RAMP.light[Math.min(9, (v * 10) | 0)], glory(0.2 + d * 0.4), 0.25 + 0.6 * v);
          } else if (ihash(cc, rr, 6) > 0.55) {
            f.set(i, SP.CHAR, GRAVEL[(ihash(cc, rr, 7) * 4) | 0], C.stoneDim, 0.25 + 0.2 * fbm(x * 5, y * 9) + lit);
          }
          continue;
        }

        // the rock: kept dark so the doorway and the stone carry the picture
        const top = rockTop(x);
        if (y >= top && G0 - top > 2.5 * unit) {
          if (y - top < 1.2 * unit) {
            f.set(i, SP.BLOCK, 4, L > 0.5 ? C.rose : C.stone, 0.8);
            continue;
          }
          if (light > 0.42 && ihash(cc, rr, flick) > 0.15) {
            const v = Math.min(1, light);
            f.set(i, SP.CHAR, RAMP.light[Math.min(9, (v * 10) | 0)], glory(0.15 + d * 0.35), 0.3 + 0.7 * v);
            continue;
          }
          const tex = fbm(x * 4.2 + 3.1, y * 4.2 + 1.7);
          const crack = Math.abs(vnoise(x * 7 + 11, y * 7) - 0.5) < 0.03;
          const lit = Math.exp(-d * 2.6) * L;
          const v = 0.18 + 0.24 * tex + lit * 0.7 - (crack ? 0.12 : 0);
          const hue = lit > 0.3 ? C.gold : v > 0.36 ? C.stone : C.stoneDim;
          f.set(i, SP.BLOCK, Math.min(6, Math.max(0, Math.round(v * 7))), hue, 0.85);
          continue;
        }

        // the sky, warming toward dawn
        const up = (G0 - y) / (G0 + 1);
        const dawn = Math.exp(-(G0 - y) * 1.7) * (0.3 + 0.6 * L);
        const v = dawn + light * 0.9;
        if (v < 0.2 && up > 0.4 && ihash(cc, rr, 2) > 0.975) {
          const tw = 0.5 + 0.5 * Math.sin(t * 2.3 + cc * 1.7 + rr);
          f.set(i, SP.CHAR, tw > 0.7 ? STAR : SPECK, C.pale, (0.25 + 0.6 * tw) * (1 - 0.75 * L));
          continue;
        }
        if (v < 0.06) continue;
        if (light > dawn) {
          const lv = Math.min(1, v);
          f.set(i, SP.CHAR, RAMP.light[Math.min(9, (lv * 10) | 0)], glory(0.12 + d * 0.4), 0.2 + 0.8 * lv);
        } else {
          const hue = v > 0.45 ? C.gold : v > 0.3 ? C.ember : v > 0.18 ? C.rose : C.dusk;
          f.set(i, SP.CHAR, RAMP.soft[Math.min(6, (v * 7) | 0)], hue, 0.25 + 0.6 * Math.min(1, v));
        }
      }

      // dust in the light
      if (L > 0.2) {
        for (let m = 0; m < DUST; m++) {
          const life = (t * 0.32 + ihash(m, 5)) % 1;
          const th = -Math.PI * (0.08 + 0.84 * ihash(m, 6));
          const dist = DOOR.r * 0.6 + life * (0.5 + 0.7 * ihash(m, 7));
          const x = DOOR.x + Math.cos(th) * dist + 0.03 * Math.sin(t + m);
          const y = DOOR.y + Math.sin(th) * dist * 0.8;
          if ((x - stoneX) ** 2 + (y - SY) ** 2 < SR * SR) continue;
          const i = cellAt(g, x, y);
          if (i < 0) continue;
          f.set(i, SP.CHAR, m % 3 ? SPECK : SPARK, GLORY + 1, (1 - life) * L);
        }
      }
    },
  };
}
