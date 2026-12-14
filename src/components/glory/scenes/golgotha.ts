import { C, SP, fbm, ihash, smooth, type Scene } from "../core";

const hill = (x: number) => 0.38 + 0.08 * x * x + 0.022 * Math.sin(x * 5.3 + 1.7) + 0.01 * Math.sin(x * 13.1);

/** The three crosses; the two beside the centre move in on narrow screens so they stay in view. */
function crosses(aspect: number) {
  const side = Math.min(0.98, aspect - 0.3);
  return [
    { x: 0, top: -0.76, bar: -0.45, half: 0.26, th: 0.062 },
    { x: -side, top: -0.17, bar: 0.01, half: 0.17, th: 0.046 },
    { x: side, top: -0.17, bar: 0.01, half: 0.17, th: 0.046 },
  ].map((c) => ({ ...c, base: hill(c.x) + 0.04 }));
}

/** Three crosses on the hill, in a neon halftone of blue, green, white and a little pink. */
export function golgotha(): Scene {
  let CROSSES = crosses(1.8);
  return {
    id: "golgotha",
    title: "Golgotha",
    words: "It is | finished",
    ref: "John 19:30",
    hold: 9,
    accent: C.nGreen,
    setup(g) {
      CROSSES = crosses(g.aspect);
    },
    draw(f, t, g) {
      const { X, Y, n, col, row } = g;
      const unit = 1 / g.S;
      const tick = Math.floor(t * 5);
      const sweepT = (t % 6.5) / 6.5;
      const sweep = -g.aspect - 1 + sweepT * (2 * g.aspect + 2);

      for (let i = 0; i < n; i++) {
        const x = X[i];
        const y = Y[i];
        const cc = col[i];
        const rr = row[i];

        let cross = false;
        for (let k = 0; k < 3; k++) {
          const cr = CROSSES[k];
          const ax = Math.abs(x - cr.x);
          if ((ax < cr.th && y > cr.top && y < cr.base) || (Math.abs(y - cr.bar) < cr.th && ax < cr.half)) {
            cross = true;
            break;
          }
        }
        if (cross) {
          const pink = ihash(cc, rr, tick) > 0.975;
          f.set(i, SP.BLOCK, 6, pink ? C.nPink : C.nWhite, 1);
          continue;
        }

        const dh = y - hill(x);
        const gx = x;
        const gy = y + 0.42;
        const gd = Math.sqrt(gx * gx * 0.9 + gy * gy * 1.5);
        const glow = Math.exp(-gd * gd * 2.2);
        const shimmer = 0.07 * Math.sin(x * 5.5 - t * 1.4 + y * 3.2);
        const d = x + y * 0.45 - sweep;
        const band = Math.exp(-(d * d) / 0.006) * 0.45;
        let v: number;

        if (dh < 0) {
          // sky: light behind the cross, rays, clouds drifting
          const ang = Math.atan2(gy, gx);
          const rays = Math.pow(Math.abs(Math.cos(ang * 6 + t * 0.05)), 10) * Math.exp(-gd * 1.4) * 0.5;
          const cl = fbm(x * 1.3 + t * 0.035, y * 3.2 - t * 0.01);
          v = glow * 0.95 + rays + (cl - 0.5) * 0.55 * (0.35 + glow) + shimmer;
          v *= 0.45 + 0.55 * smooth(-1.1, 0.35, y);
          v += Math.exp(dh / 0.05) * 0.14 + band * 0.7;
          // keep the sky below white so the crosses stand clear, save a few sparks in the glow
          v = Math.min(v, 0.62);
          if (glow > 0.45 && ihash(cc, rr, tick) > 0.97) v = 0.9;
        } else {
          if (dh < 1.25 * unit) {
            f.set(i, SP.BLOCK, 6, ihash(cc, rr, tick) > 0.97 ? C.nPink : C.nWhite, 1);
            continue;
          }
          const tex = fbm(x * 3.2 + 9.1, y * 6.4 + 2.3);
          v = 0.68 + (tex - 0.5) * 0.65 - dh * 0.75 + glow * 0.3 + shimmer + band;
          if (dh < 4 * unit && ihash(cc, rr, tick) > 0.88) v += 0.25; // wind in the grass
        }

        v += (ihash(cc, rr, 1) - 0.5) * 0.12; // dither the tiers together
        if (v < 0.16) {
          if (ihash(cc, rr, 3) > 0.93) f.set(i, SP.BLOCK, 0, C.nBlueDim, 0.5 + 0.5 * Math.sin(t * 2 + cc));
          continue;
        }
        let hue: number;
        let lvl: number;
        if (v < 0.38) {
          hue = C.nBlue;
          lvl = 1 + Math.round(((v - 0.16) / 0.22) * 2);
        } else if (v < 0.7) {
          hue = C.nGreen;
          lvl = 3 + Math.round(((v - 0.38) / 0.32) * 2);
        } else {
          hue = C.nWhite;
          lvl = v > 0.86 ? 6 : 5;
        }
        if (ihash(cc, rr, tick * 7 + 1) > 0.996) {
          hue = C.nPink;
          lvl = 5;
        }
        f.set(i, SP.BLOCK, lvl, hue, 1);
      }
    },
  };
}
