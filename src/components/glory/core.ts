// Shared pieces of the Glory reel: the cell grid, the cell field every scene paints into,
// the palette, the glyph sets and a little noise.

/** What a cell is drawn as. */
export const SP = {
  NONE: 0,
  CHAR: 1, // g = index into CHARS
  BLOCK: 2, // g = 0..6, a halftone square
  DOT: 3, // g = 0..4
  BAR: 4, // g = 0..4, a full-height bar, for streaks
  RING: 5, // circuit pad
  PAD: 6, // lit circuit pad
  HATCH: 7, // chip die
  TRACE: 8, // g = bit mask of neighbour connections, see DIR8
} as const;

export const CHARS = " .,:;'`-~_=+*!|/\\<>^()[]{}?#%&@$01oOxX";

export function ch(c: string): number {
  const k = CHARS.indexOf(c);
  if (k < 0) throw new Error(`glyph "${c}" missing from CHARS`);
  return k;
}

const glyphs = (s: string) => Uint8Array.from(Array.from(s, ch));

export const RAMP = {
  light: glyphs(" .:-=+*#%@"),
  soft: glyphs(" .:-=+*"),
  glitch: glyphs("01<>/\\|#%&@$?*+=xX"),
};

/** Neighbour directions for circuit traces; bit b of a trace cell's g connects toward DIR8[b]. */
export const DIR8: readonly (readonly [number, number])[] = [
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
  [-1, 0],
  [-1, -1],
  [0, -1],
  [1, -1],
];

export function dirBit(dx: number, dy: number): number {
  for (let b = 0; b < 8; b++) if (DIR8[b][0] === dx && DIR8[b][1] === dy) return 1 << b;
  return 0;
}

const BASE = {
  white: "#ffffff",
  hot: "#fff7e6",
  bone: "#efe9df",
  gold: "#f0c37a",
  ember: "#ff5b26",
  sky: "#4a74ff",
  mint: "#9fe3dc",
  // Golgotha: a neon halftone
  nWhite: "#f2fbff",
  nGreen: "#2fe6a7",
  nBlue: "#1f9bff",
  nBlueDim: "#1559c0",
  nNavy: "#0f2c6a",
  nPink: "#ff6fd8",
  // circuit
  silver: "#b9bdc7",
  steel: "#6b7080",
  sub: "#1c2a55",
  subHi: "#30509f",
  // still waters, the dove
  moon: "#f6f2e6",
  pale: "#cfe6ff",
  skyDim: "#2c4bb8",
  deep: "#18265f",
  pasture: "#3aa889",
  pastureDim: "#1d5a4a",
  // the tomb
  stoneHi: "#b8a99a",
  stone: "#7d7167",
  stoneDim: "#4a423b",
  dusk: "#5b3f8c",
  rose: "#d9607a",
} as const;

export type Hue = keyof typeof BASE;
export const PALETTE: string[] = Object.values(BASE);
export const C = Object.fromEntries(Object.keys(BASE).map((k, i) => [k, i])) as Record<Hue, number>;

/** First of 12 steps from white-gold at the core, to ember, to a cold heavenly blue. */
export const GLORY = PALETTE.length;
const STOPS: [number, [number, number, number]][] = [
  [0, [255, 247, 230]],
  [0.22, [240, 195, 122]],
  [0.5, [255, 91, 38]],
  [0.95, [74, 116, 255]],
];
function gloryAt(r: number): [number, number, number] {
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
for (let k = 0; k < 12; k++) {
  const [r, g, b] = gloryAt(k / 11);
  PALETTE.push(`rgb(${r | 0},${g | 0},${b | 0})`);
}
/** Palette index for a distance from the light, 0 (core) to 1 (edge). */
export const glory = (r: number) => GLORY + Math.min(11, Math.max(0, (r * 12) | 0));

// ---------------------------------------------------------------------------------------------

/** A grid of square cells laid over the canvas. Scene units: y runs -1..1 down the shorter side. */
export interface Grid {
  w: number;
  h: number;
  dpr: number;
  cell: number; // css px per cell
  cols: number;
  rows: number;
  n: number;
  ox: number; // css px offset of the first cell
  oy: number;
  cx: number; // centre, in cells
  cy: number;
  S: number; // cells per scene unit
  aspect: number; // half-width in scene units
  X: Float32Array; // scene coordinates of each cell centre
  Y: Float32Array;
  col: Uint16Array;
  row: Uint16Array;
}

export function makeGrid(w: number, h: number, dpr: number, rowsWanted: number, minCell = 6): Grid {
  const cell = Math.max(minCell, h / rowsWanted);
  const rows = Math.max(1, Math.floor(h / cell + 1e-6));
  const cols = Math.max(1, Math.floor(w / cell + 1e-6));
  const n = cols * rows;
  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;
  const S = Math.min(cols, rows) / 2;
  const X = new Float32Array(n);
  const Y = new Float32Array(n);
  const col = new Uint16Array(n);
  const row = new Uint16Array(n);
  for (let r = 0, i = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++, i++) {
      X[i] = (c - cx) / S;
      Y[i] = (r - cy) / S;
      col[i] = c;
      row[i] = r;
    }
  }
  return {
    w,
    h,
    dpr,
    cell,
    cols,
    rows,
    n,
    ox: (w - cols * cell) / 2,
    oy: (h - rows * cell) / 2,
    cx,
    cy,
    S,
    aspect: cols / 2 / S,
    X,
    Y,
    col,
    row,
  };
}

/** Cell index for a point in scene units, or -1 if it falls off the grid. */
export function cellAt(g: Grid, x: number, y: number): number {
  const c = Math.round(g.cx + x * g.S);
  const r = Math.round(g.cy + y * g.S);
  if (c < 0 || r < 0 || c >= g.cols || r >= g.rows) return -1;
  return r * g.cols + c;
}

/** One frame of cells: sprite kind, glyph/level/mask, palette colour and opacity. */
export class Field {
  readonly s: Uint8Array;
  readonly g: Uint8Array;
  readonly c: Uint8Array;
  readonly a: Float32Array;
  constructor(readonly n: number) {
    this.s = new Uint8Array(n);
    this.g = new Uint8Array(n);
    this.c = new Uint8Array(n);
    this.a = new Float32Array(n);
  }
  clear() {
    this.s.fill(0);
    this.a.fill(0);
  }
  set(i: number, s: number, g: number, c: number, a: number) {
    this.s[i] = s;
    this.g[i] = g;
    this.c[i] = c;
    this.a[i] = a;
  }
  copy(i: number, src: Field, j: number) {
    this.s[i] = src.s[j];
    this.g[i] = src.g[j];
    this.c[i] = src.c[j];
    this.a[i] = src.a[j];
  }
  lit(i: number, min = 0.05) {
    return this.s[i] !== 0 && this.a[i] > min;
  }
}

export interface Ctx {
  frame: number;
  accentA: number;
  accentB: number;
}

export interface Scene {
  id: string;
  title: string;
  /** the verse; a " | " marks where the headline turns to italic */
  words: string;
  ref: string;
  /** seconds on screen, counted from the start of its entrance */
  hold: number;
  /** palette index for the pointer's light */
  accent: number;
  setup?(g: Grid): void;
  draw(f: Field, t: number, g: Grid, k: Ctx): void;
}

export interface Transition {
  name: string;
  dur: number;
  /** A: the outgoing scene now; B: the incoming scene as it will look once the transition ends */
  begin?(A: Field, B: Field, g: Grid): void;
  draw(out: Field, A: Field, B: Field, p: number, e: number, g: Grid, k: Ctx): void;
}

// ---------------------------------------------------------------------------------------------

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

export function smooth(a: number, b: number, x: number) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Integer hash to 0..1. */
export function ihash(x: number, y: number, z = 0): number {
  let h = (Math.imul(x | 0, 0x27d4eb2d) + Math.imul(y | 0, 0x165667b1) + Math.imul(z | 0, 0x2545f491)) | 0;
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Smooth value noise, 0..1. */
export function vnoise(x: number, y: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = ihash(xi, yi);
  const b = ihash(xi + 1, yi);
  const c = ihash(xi, yi + 1);
  const d = ihash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function fbm(x: number, y: number): number {
  return vnoise(x, y) * 0.55 + vnoise(x * 2.03 + 17.1, y * 2.03 + 3.7) * 0.3 + vnoise(x * 4.1 + 5.3, y * 4.1 + 11.9) * 0.15;
}
