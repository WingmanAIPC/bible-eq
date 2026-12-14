import { GLORY, RAMP, SP, ch, glory, ihash, smooth, type Scene } from "../core";

const MOTES = 64;
const EMBER = [ch("."), ch("."), ch("'"), ch("*")];

/** The original light: a radiant core with a cross of beams, now breathing, with embers rising. */
export function lamp(): Scene {
  return {
    id: "lamp",
    title: "The lamp",
    words: "Thy word is a lamp | unto my feet",
    ref: "Psalm 119:105",
    hold: 9,
    accent: GLORY + 2,
    draw(f, t, g) {
      const { X, Y, n, col, row } = g;
      const tick = Math.floor(t * 1.5);
      const breathe = 1 + 0.07 * Math.sin(t * 1.15);
      for (let i = 0; i < n; i++) {
        const x = X[i];
        const y = Y[i];
        const r2 = x * x + y * y;
        const r = Math.sqrt(r2);
        const a = Math.atan2(y, x);

        let v = Math.exp(-r2 * 2.6) * 0.9 * breathe; // core glow
        v +=
          (Math.pow(Math.abs(Math.cos(a * 9 + t * 0.06)), 40) * 0.55 +
            Math.pow(Math.abs(Math.cos(a * 23 - t * 0.09)), 70) * 0.35) *
          Math.exp(-r * 1.05);

        const vertical = Math.exp(-(x * x) / 0.0018) * smooth(-0.78, -0.62, y) * (1 - smooth(0.82, 1.0, y));
        const horizontal = Math.exp(-((y + 0.24) * (y + 0.24)) / 0.0018) * (1 - smooth(0.36, 0.5, Math.abs(x)));
        v += Math.max(vertical, horizontal) * 0.95 * Math.exp(-r * 0.5);

        // slow shimmer
        const s = 0.5 + 0.5 * Math.sin(x * 14 + t * 1.2) * Math.sin(y * 11 - t * 0.8 + Math.sin(x * 3 + t * 0.4));
        v *= 0.6 + 0.4 * s;

        // drifting dust
        if (ihash(col[i], row[i], tick) > 0.993) v += 0.3 * Math.exp(-r * 0.7);

        if (v < 0.05) continue;
        if (v > 1) v = 1;
        f.set(i, SP.CHAR, RAMP.light[Math.min(9, (v * 10) | 0)], glory(r * 0.95), 0.18 + 0.82 * v);
      }

      // embers rising through the light
      for (let m = 0; m < MOTES; m++) {
        const life = (t * (0.07 + ihash(m, 2) * 0.1) + ihash(m, 3) * 2.4) % 2.4;
        const y = 1.15 - life;
        const x = (ihash(m, 1) * 2 - 1) * Math.min(1.6, g.aspect) * 0.6 + 0.05 * Math.sin(t * 0.9 + m);
        const c = Math.round(g.cx + x * g.S);
        const rr = Math.round(g.cy + y * g.S);
        if (c < 0 || rr < 0 || c >= g.cols || rr >= g.rows) continue;
        const i = rr * g.cols + c;
        const a = 0.2 + 0.65 * Math.sin((Math.PI * life) / 2.4);
        if (f.a[i] > a) continue;
        f.set(i, SP.CHAR, EMBER[m & 3], GLORY + 1 + (m % 3), a);
      }
    },
  };
}
