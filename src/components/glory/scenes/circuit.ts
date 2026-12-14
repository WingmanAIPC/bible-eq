import { C, DIR8, SP, dirBit, ihash, type Grid, type Scene } from "../core";

// The crucifix as a circuit board, drawn on a lattice where one step is one cell (two on very
// tall canvases). y runs down; the chip — the heart — sits at the crossing of the beams.
// Each trace starts on the chip and is a list of moves; it ends in a pad.
const CHIP = { x0: -2, x1: 2, y0: -13, y1: -9 };

type Trace = { at: [number, number]; path: string; pad?: boolean };

const TRACES: Trace[] = [
  // crown: five traces up from the chip, leaning, each ending in a pad
  ...[-2, -1, 0, 1, 2].map((x): Trace => ({ at: [x, -13], path: "U4 UL2 U1", pad: true })),
  // left arm
  { at: [-2, -13], path: "L8 UL1 L9", pad: true },
  { at: [-2, -12], path: "L9 UL1 L5", pad: true },
  { at: [-2, -11], path: "L10 UL1 L2", pad: true },
  { at: [-2, -10], path: "L4 DL1 L1", pad: true },
  // right arm
  { at: [2, -13], path: "R9 UR1 R8", pad: true },
  { at: [2, -12], path: "R10 UR1 R5", pad: true },
  { at: [2, -11], path: "R11 UR1 R2", pad: true },
  { at: [2, -10], path: "R3 DR1 R2", pad: true },
  // body, down to the feet
  { at: [-2, -9], path: "D3 DL2 D9 DR2 D3", pad: true },
  { at: [-1, -9], path: "D4 DL1 D9 DR1 D7 DL2", pad: true },
  { at: [0, -9], path: "D25 DL2", pad: true },
  { at: [1, -9], path: "D27 DL2", pad: true },
  { at: [2, -9], path: "D2 DR1 D7", pad: true },
  { at: [-2, -9], path: "DL3 D11", pad: true },
  // branches off the body
  { at: [1, 5], path: "DR2 D3", pad: true },
  { at: [1, 11], path: "DR1 R1", pad: true },
  { at: [-2, 8], path: "DL2 D3", pad: true },
];

const MOVE: Record<string, [number, number]> = {
  R: [1, 0],
  DR: [1, 1],
  D: [0, 1],
  DL: [-1, 1],
  L: [-1, 0],
  UL: [-1, -1],
  U: [0, -1],
  UR: [1, -1],
};

const BEAT = 1.7; // seconds between heartbeats
const SPEED = 26; // cells per second along a trace
const ROUTE = 34; // cells per second while the board is drawn in

/** A cross of copper. Light routes out from the heart, then pulses through every trace. */
export function circuit(): Scene {
  let mask = new Uint8Array(0);
  let arc = new Float32Array(0); // distance from the chip along the traces
  let pad = new Uint8Array(0);
  let chip = new Uint8Array(0);
  let near = new Uint8Array(0); // 1..3 = cells from a trace, 0 = far
  let maxArc = 0;

  return {
    id: "circuit",
    title: "Held together",
    words: "In him all things | are held together",
    ref: "Colossians 1:17",
    hold: 10,
    accent: C.gold,

    setup(g: Grid) {
      const n = g.n;
      mask = new Uint8Array(n);
      arc = new Float32Array(n).fill(Infinity);
      pad = new Uint8Array(n);
      chip = new Uint8Array(n);
      near = new Uint8Array(n);
      maxArc = 0;
      const k = g.rows >= 88 ? 2 : 1;
      const c0 = Math.round(g.cx);
      const r0 = Math.round(g.cy);
      const idx = (x: number, y: number) => {
        const c = c0 + x;
        const r = r0 + y;
        return c < 0 || r < 0 || c >= g.cols || r >= g.rows ? -1 : r * g.cols + c;
      };

      for (let y = CHIP.y0 * k; y <= CHIP.y1 * k + k - 1; y++)
        for (let x = CHIP.x0 * k; x <= CHIP.x1 * k + k - 1; x++) {
          const i = idx(x, y);
          if (i >= 0) {
            chip[i] = 1;
            arc[i] = 0;
          }
        }

      // a branch starts wherever its parent trace already reached
      const order = [...TRACES].sort((a, b) => Number(isBranch(a)) - Number(isBranch(b)));
      for (const tr of order) {
        let x = tr.at[0] * k;
        let y = tr.at[1] * k;
        const start = idx(x, y);
        let s = start >= 0 && Number.isFinite(arc[start]) ? arc[start] : 0;
        const cells: number[] = [start];
        const steps: [number, number][] = [];
        for (const mv of tr.path.split(" ")) {
          const m = /^([A-Z]+)(\d+)$/.exec(mv);
          if (!m) continue;
          const [dx, dy] = MOVE[m[1]];
          for (let j = 0; j < Number(m[2]) * k; j++) {
            x += dx;
            y += dy;
            cells.push(idx(x, y));
            steps.push([dx, dy]);
          }
        }
        for (let j = 1; j < cells.length; j++) {
          const i = cells[j];
          s += 1;
          if (i < 0) continue;
          const [dx, dy] = steps[j - 1];
          mask[i] |= dirBit(-dx, -dy);
          if (j + 1 < cells.length) mask[i] |= dirBit(steps[j][0], steps[j][1]);
          // the cell it came from points back at this one, unless that cell is the chip
          const prev = cells[j - 1];
          if (prev >= 0 && !chip[prev]) mask[prev] |= dirBit(dx, dy);
          if (s < arc[i]) arc[i] = s;
        }
        const end = cells[cells.length - 1];
        if (tr.pad && end >= 0) pad[end] = 1;
        maxArc = Math.max(maxArc, s);
      }

      // glow around the copper; each halo cell appears once the trace beside it is routed
      for (let i = 0; i < n; i++) if (mask[i] || chip[i]) near[i] = 4;
      for (let pass = 3; pass >= 1; pass--) {
        for (let i = 0; i < n; i++) {
          if (near[i] !== pass + 1) continue;
          const c = g.col[i];
          const r = g.row[i];
          for (const [dx, dy] of DIR8) {
            const cc = c + dx;
            const rr = r + dy;
            if (cc < 0 || rr < 0 || cc >= g.cols || rr >= g.rows) continue;
            const j = rr * g.cols + cc;
            if (!near[j]) {
              near[j] = pass;
              arc[j] = arc[i];
            } else if (near[j] === pass && arc[i] < arc[j]) arc[j] = arc[i];
          }
        }
      }
    },

    draw(f, t, g) {
      const { n, col, row } = g;
      const reveal = (t - 0.35) * ROUTE;
      const live = 0.35 + maxArc / ROUTE + 0.2; // when the board is complete
      const tick = Math.floor(t * 8);
      // heartbeats: lub-dub, with a packet of light sent down every trace
      const since = t - live;
      const nb = since >= 0 ? Math.floor(since / BEAT) : -1;
      const tb = since >= 0 ? live + nb * BEAT : -Infinity;
      const beat = since >= 0 ? Math.exp(-(t - tb) * 9) + 0.7 * Math.exp(-Math.max(0, t - tb - 0.22) * 9) * (t > tb + 0.22 ? 1 : 0) : 0;

      for (let i = 0; i < n; i++) {
        if (chip[i]) {
          if (reveal < 0) continue;
          const on = Math.min(1, reveal / 3);
          f.set(i, SP.HATCH, 0, beat > 0.35 ? C.hot : C.silver, on * (0.6 + 0.4 * Math.min(1, beat)));
          continue;
        }
        const k = arc[i];
        if (mask[i] && k <= reveal) {
          let glow = 0;
          for (let b = 0; b < 2 && b <= nb; b++) {
            const tStart = tb - b * BEAT;
            const d = (t - tStart) * SPEED - k; // >0: the packet has passed
            if (d < -1.5) continue;
            glow = Math.max(glow, d < 0 ? Math.exp(-(d * d) / 0.8) : Math.exp(-d / 6));
          }
          const head = Math.max(0, 1 - Math.abs(reveal - k) / 2.5) * (t < live + 0.4 ? 1 : 0);
          const v = Math.max(glow, head);
          const hue = v > 0.72 ? C.hot : v > 0.42 ? C.gold : v > 0.18 ? C.ember : C.bone;
          if (pad[i]) {
            const lit = v > 0.3;
            f.set(i, lit ? SP.PAD : SP.RING, 0, lit ? (v > 0.6 ? C.hot : C.gold) : C.bone, lit ? 0.6 + 0.4 * v : 0.62);
          } else {
            f.set(i, SP.TRACE, mask[i], hue, 0.4 + 0.6 * v);
          }
          continue;
        }

        // the board beneath: a faint grid of vias, brighter near the copper
        const c = col[i];
        const r = row[i];
        const nr = near[i];
        if (nr && reveal > arc[i] - 6) {
          f.set(i, SP.DOT, nr >= 3 ? 1 : 0, C.subHi, 0.25 + nr * 0.1 + beat * 0.12);
        } else if ((c & 1) === 0 && (r & 1) === 0) {
          const blink = ihash(c, r, tick) > 0.994;
          f.set(i, SP.DOT, blink ? 1 : 0, blink ? C.subHi : C.sub, blink ? 0.8 : 0.5);
        }
      }
    },
  };
}

function isBranch(tr: Trace) {
  const [x, y] = tr.at;
  return !(x >= CHIP.x0 && x <= CHIP.x1 && y >= CHIP.y0 && y <= CHIP.y1);
}
