import { C, GLORY, RAMP, SP, cellAt, ch, ihash, smooth, type Grid, type Scene } from "../core";

const SS = 3; // supersamples per cell edge
const SCALE = 1.4; // the bird's size, in scene units per model unit
const TILT = -0.2; // gliding down, head first
const PERIOD = 1.6; // seconds per wingbeat
const EYE = [-0.29, -0.085] as const;
const FLAKES = 48;
const SPECK = ch(".");
const SPARK = ch("+");

/** A dove, wings beating, coming down through a column of light. */
export function dove(): Scene {
  let ctx: CanvasRenderingContext2D | null = null;
  let W = 0;
  let H = 0;
  let cov = new Float32Array(0); // how much of each cell the bird covers
  let near = new Float32Array(0); // how much of that is body and near wing, not the far wing
  let eye = -1;

  return {
    id: "dove",
    title: "The dove",
    words: "The Spirit of God | descending like a dove",
    ref: "Matthew 3:16",
    hold: 9,
    accent: C.mint,

    setup(g) {
      const cv = document.createElement("canvas");
      W = cv.width = g.cols * SS;
      H = cv.height = g.rows * SS;
      ctx = cv.getContext("2d", { willReadFrequently: true });
      cov = new Float32Array(g.n);
      near = new Float32Array(g.n);
    },

    draw(f, t, g) {
      const lift = 0.1 + 0.06 * smooth(0, 7, t) + 0.03 * Math.sin(t * 1.3);
      if (ctx) eye = rasterize(ctx, W, H, g, t, lift, cov, near);
      const { X, Y, n } = g;

      for (let i = 0; i < n; i++) {
        const x = X[i];
        const y = Y[i];
        const v0 = cov[i];
        if (v0 > 0.1) {
          // a halftone bird: square size follows coverage, so the edges come out smooth
          const lvl = Math.min(6, Math.round(v0 * 6.5));
          if (i === eye) f.set(i, SP.BLOCK, 1, C.deep, 1);
          else if (near[i] > 0.5) f.set(i, SP.BLOCK, lvl, v0 < 0.55 ? C.mint : y < lift + 0.02 ? C.white : C.pale, 0.95);
          else f.set(i, SP.BLOCK, lvl, C.mint, 0.5); // the far wing, a step back in the shadow
          continue;
        }
        const bw = 0.07 + 0.13 * (y + 1);
        const beam = Math.exp(-(x * x) / (bw * bw)) * (0.5 - 0.17 * (y + 1)) * (0.85 + 0.15 * Math.sin(t * 1.7 + y * 6));
        const hy = y - lift;
        const halo = Math.exp(-(x * x + hy * hy) * 4.5) * 0.36;
        const ra = Math.atan2(x, y + 1.3);
        const rays = Math.pow(Math.abs(Math.cos(ra * 22 + t * 0.1)), 30) * 0.32 * Math.exp(-(y + 1) * 0.9);
        const glow = beam + halo;
        if (glow + rays < 0.05) continue;
        if (rays > glow) {
          f.set(i, SP.CHAR, RAMP.soft[Math.min(6, (rays * 8) | 0)], rays > 0.22 ? C.mint : C.skyDim, 0.15 + 0.7 * Math.min(1, rays));
        } else {
          // the column of light, as a dotted screen
          f.set(i, SP.DOT, Math.min(4, (glow * 7) | 0), glow > 0.4 ? C.pale : glow > 0.2 ? C.mint : C.skyDim, 0.25 + 0.6 * Math.min(1, glow));
        }
      }

      // light falling like snow
      for (let m = 0; m < FLAKES; m++) {
        const life = (t * (0.05 + ihash(m, 8) * 0.07) + ihash(m, 9)) % 1;
        const y = -1.1 + life * 2.3;
        const x = (ihash(m, 7) * 2 - 1) * Math.min(g.aspect, 1.8) * 0.85 + 0.05 * Math.sin(t * 0.8 + m * 1.7);
        const i = cellAt(g, x, y);
        if (i < 0 || cov[i] > 0.1) continue;
        const a = Math.sin(Math.PI * life) * 0.85;
        f.set(i, SP.CHAR, m % 4 ? SPECK : SPARK, m % 5 ? C.pale : GLORY + 1, a);
      }
    },
  };
}

/**
 * A wing as a fan of feathers from the shoulder; flap 1 is fully raised, -1 fully lowered.
 * Each feather cuts a thin gap around itself so the feathers, and the body under them, read apart.
 */
function wing(x: CanvasRenderingContext2D, px: number, py: number, flap: number, size: number) {
  const phi = -0.3 - 0.5 * flap;
  const feather = (ang: number, len: number, w: number) => {
    x.save();
    x.rotate(ang);
    x.globalCompositeOperation = "destination-out";
    x.beginPath();
    x.ellipse(len / 2, 0, len / 2 + 0.02, w + 0.02, 0, 0, Math.PI * 2);
    x.fill();
    x.globalCompositeOperation = "source-over";
    x.beginPath();
    x.ellipse(len / 2, 0, len / 2, w, 0, 0, Math.PI * 2);
    x.fill();
    x.restore();
  };
  x.save();
  x.translate(px, py);
  for (let k = 7; k >= 0; k--) {
    const q = k / 7; // 0: the long primaries at the leading edge; 1: toward the body
    feather(phi - 0.3 + q * 0.85, (0.68 - q * 0.32) * size, 0.045 + 0.02 * q);
  }
  feather(phi + 0.15, 0.3 * size, 0.085);
  x.restore();
}

/**
 * Draw the dove in scene units onto a small canvas, then measure how much of each cell it covers
 * and how much of that is the near side. The far wing is painted blue, the rest white, so the red
 * channel tells them apart. Returns the cell of the eye.
 */
function rasterize(
  x: CanvasRenderingContext2D,
  W: number,
  H: number,
  g: Grid,
  t: number,
  lift: number,
  cov: Float32Array,
  near: Float32Array,
): number {
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.clearRect(0, 0, W, H);
  const u = g.S * SS * SCALE;
  const tx = (g.cx + 0.5) * SS;
  const ty = (g.cy + 0.5 + lift * g.S) * SS;
  x.setTransform(u, 0, 0, u, tx, ty);
  x.rotate(TILT);

  // seen from the side, facing left; the far wing beats a moment behind the near one
  const beat = (t * Math.PI * 2) / PERIOD;
  x.fillStyle = "#00f";
  wing(x, 0.1, -0.09, Math.sin(beat - 0.7), 0.92);
  x.fillStyle = "#fff";

  // body and breast
  x.beginPath();
  x.ellipse(0.03, 0.03, 0.27, 0.11, 0.08, 0, Math.PI * 2);
  x.fill();
  x.beginPath();
  x.ellipse(-0.12, 0.04, 0.15, 0.115, 0, 0, Math.PI * 2);
  x.fill();
  // head and beak
  x.beginPath();
  x.arc(-0.27, -0.07, 0.085, 0, Math.PI * 2);
  x.fill();
  x.beginPath();
  x.moveTo(-0.345, -0.088);
  x.lineTo(-0.445, -0.052);
  x.lineTo(-0.34, -0.035);
  x.closePath();
  x.fill();
  // tail, notched
  x.beginPath();
  x.moveTo(0.2, -0.02);
  x.lineTo(0.58, -0.08);
  x.lineTo(0.55, 0.02);
  x.lineTo(0.6, 0.12);
  x.lineTo(0.2, 0.09);
  x.closePath();
  x.fill();

  wing(x, -0.05, -0.05, Math.sin(beat), 1);

  const data = x.getImageData(0, 0, W, H).data;
  const inv = 1 / (255 * SS * SS);
  for (let r = 0, i = 0; r < g.rows; r++) {
    for (let c = 0; c < g.cols; c++, i++) {
      let a = 0;
      let red = 0;
      for (let yy = 0; yy < SS; yy++) {
        let p = ((r * SS + yy) * W + c * SS) * 4;
        for (let xx = 0; xx < SS; xx++, p += 4) {
          a += data[p + 3];
          red += data[p] * data[p + 3];
        }
      }
      cov[i] = a * inv;
      near[i] = a > 0 ? red / (255 * a) : 0;
    }
  }

  const cs = Math.cos(TILT);
  const sn = Math.sin(TILT);
  const ex = tx + u * (EYE[0] * cs - EYE[1] * sn);
  const ey = ty + u * (EYE[0] * sn + EYE[1] * cs);
  const c = Math.floor(ex / SS);
  const r = Math.floor(ey / SS);
  return c >= 0 && r >= 0 && c < g.cols && r < g.rows ? r * g.cols + c : -1;
}
