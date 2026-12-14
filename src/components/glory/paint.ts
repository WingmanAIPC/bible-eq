import { CHARS, DIR8, PALETTE, SP, type Field, type Grid } from "./core";

// Sprite columns in the atlas; one row per palette colour.
const NCH = CHARS.length;
const S_BLOCK = NCH; // 7 sizes
const S_DOT = NCH + 7; // 5 sizes
const S_BAR = NCH + 12; // 5 widths
const S_RING = NCH + 17;
const S_PAD = NCH + 18;
const S_HATCH = NCH + 19;
const NSPRITE = NCH + 20;
const AQ = 6; // opacity steps for traces

/** Draws a Field onto a canvas, stamping pre-rendered glyphs from an atlas. */
export class Painter {
  private ctx: CanvasRenderingContext2D;
  private atlas: HTMLCanvasElement;
  private sp = 1;
  private cellD = 1;
  private px = new Float32Array(0);
  private py = new Float32Array(0);
  private buckets: number[][] = [];
  strength = 1;

  constructor(private canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2d canvas unavailable");
    this.ctx = ctx;
    this.atlas = document.createElement("canvas");
  }

  layout(g: Grid, font: string) {
    this.canvas.width = Math.max(1, Math.round(g.w * g.dpr));
    this.canvas.height = Math.max(1, Math.round(g.h * g.dpr));
    this.cellD = g.cell * g.dpr;
    const sp = (this.sp = Math.max(3, Math.round(this.cellD)));
    this.px = new Float32Array(g.n);
    this.py = new Float32Array(g.n);
    const pad = (this.cellD - sp) / 2;
    for (let i = 0; i < g.n; i++) {
      this.px[i] = Math.round((g.ox + g.col[i] * g.cell) * g.dpr + pad);
      this.py[i] = Math.round((g.oy + g.row[i] * g.cell) * g.dpr + pad);
    }
    this.buildAtlas(font);
  }

  private buildAtlas(font: string) {
    const sp = this.sp;
    const a = this.atlas;
    a.width = sp * NSPRITE;
    a.height = sp * PALETTE.length;
    const x = a.getContext("2d");
    if (!x) return;
    x.clearRect(0, 0, a.width, a.height);
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.font = `${Math.max(4, Math.round(sp * 0.92))}px ${font}`;
    const mid = sp / 2;
    for (let c = 0; c < PALETTE.length; c++) {
      const y0 = c * sp;
      x.fillStyle = PALETTE[c];
      x.strokeStyle = PALETTE[c];
      x.globalAlpha = 1;
      for (let k = 1; k < NCH; k++) x.fillText(CHARS[k], k * sp + mid, y0 + mid + sp * 0.04);
      for (let L = 0; L < 7; L++) {
        const s = Math.max(1, Math.round(sp * (0.2 + L * 0.115)));
        const o = Math.floor((sp - s) / 2);
        x.fillRect((S_BLOCK + L) * sp + o, y0 + o, s, s);
      }
      for (let L = 0; L < 5; L++) {
        x.beginPath();
        x.arc((S_DOT + L) * sp + mid, y0 + mid, Math.max(0.6, sp * (0.08 + L * 0.075)), 0, Math.PI * 2);
        x.fill();
      }
      for (let L = 0; L < 5; L++) {
        const bw = Math.max(1, Math.round(sp * (0.16 + L * 0.15)));
        x.fillRect((S_BAR + L) * sp + Math.floor((sp - bw) / 2), y0, bw, sp);
      }
      // circuit pad: a ring whose outer edge meets the trace at the cell boundary
      const lw = Math.max(1, sp * 0.14);
      x.lineWidth = lw;
      x.beginPath();
      x.arc(S_RING * sp + mid, y0 + mid, sp * 0.5 - lw / 2, 0, Math.PI * 2);
      x.stroke();
      // lit pad: thicker ring with a bright centre
      x.lineWidth = lw * 1.6;
      x.beginPath();
      x.arc(S_PAD * sp + mid, y0 + mid, sp * 0.5 - lw * 0.8, 0, Math.PI * 2);
      x.stroke();
      x.beginPath();
      x.arc(S_PAD * sp + mid, y0 + mid, sp * 0.14, 0, Math.PI * 2);
      x.fill();
      // chip die: a dim plate scored with pins
      const hx = S_HATCH * sp;
      x.globalAlpha = 0.45;
      x.fillRect(hx, y0, sp, sp);
      x.globalAlpha = 1;
      const pw = Math.max(1, Math.round(sp * 0.12));
      for (const f of [0.25, 0.62]) x.fillRect(hx + Math.round(sp * f), y0, pw, sp);
    }
  }

  paint(f: Field, g: Grid) {
    const { ctx, atlas, sp, px, py } = this;
    const k = this.strength;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.paintTraces(f, g);
    for (let i = 0; i < g.n; i++) {
      const s = f.s[i];
      if (s === SP.NONE || s === SP.TRACE) continue;
      let a = f.a[i] * k;
      if (a < 0.02) continue;
      if (a > 1) a = 1;
      let sx: number;
      switch (s) {
        case SP.CHAR:
          sx = f.g[i];
          break;
        case SP.BLOCK:
          sx = S_BLOCK + Math.min(6, f.g[i]);
          break;
        case SP.DOT:
          sx = S_DOT + Math.min(4, f.g[i]);
          break;
        case SP.BAR:
          sx = S_BAR + Math.min(4, f.g[i]);
          break;
        case SP.RING:
          sx = S_RING;
          break;
        case SP.PAD:
          sx = S_PAD;
          break;
        default:
          sx = S_HATCH;
      }
      ctx.globalAlpha = a;
      ctx.drawImage(atlas, sx * sp, f.c[i] * sp, sp, sp, px[i], py[i], sp, sp);
    }
    ctx.globalAlpha = 1;
  }

  /** Circuit traces: each cell draws half-segments toward the neighbours its mask names. */
  private paintTraces(f: Field, g: Grid) {
    const { ctx, px, py, buckets } = this;
    const k = this.strength;
    let any = false;
    for (let i = 0; i < g.n; i++) {
      if (f.s[i] !== SP.TRACE) continue;
      const a = f.a[i] * k;
      if (a < 0.03) continue;
      const key = f.c[i] * AQ + Math.min(AQ - 1, (a * AQ) | 0);
      (buckets[key] ??= []).push(i);
      any = true;
    }
    if (!any) return;
    const half = this.cellD / 2;
    const mid = this.sp / 2;
    ctx.lineCap = "round";
    for (let key = 0; key < buckets.length; key++) {
      const list = buckets[key];
      if (!list || list.length === 0) continue;
      ctx.beginPath();
      for (const i of list) {
        const m = f.g[i];
        const x0 = px[i] + mid;
        const y0 = py[i] + mid;
        for (let b = 0; b < 8; b++) {
          if (!(m & (1 << b))) continue;
          ctx.moveTo(x0, y0);
          ctx.lineTo(x0 + DIR8[b][0] * half, y0 + DIR8[b][1] * half);
        }
      }
      const alpha = ((key % AQ) + 1) / AQ;
      ctx.strokeStyle = PALETTE[(key / AQ) | 0];
      ctx.globalAlpha = alpha * 0.16;
      ctx.lineWidth = this.cellD * 0.62;
      ctx.stroke();
      ctx.globalAlpha = alpha;
      ctx.lineWidth = Math.max(1, this.cellD * 0.17);
      ctx.stroke();
      list.length = 0;
    }
    ctx.globalAlpha = 1;
  }
}
