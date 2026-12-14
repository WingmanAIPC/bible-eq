import { Field, type Ctx, type Grid, type Scene, type Transition } from "./core";

type Running = { t: Transition; start: number; from: number; to: number; shown: boolean };

/** Plays scenes in a loop, handing each to the next through its transition. */
export class Reel {
  private g: Grid | null = null;
  private A = new Field(0);
  private B = new Field(0);
  private out = new Field(0);
  private idx = 0;
  private start = 0; // clock time the current scene began
  private clock = 0;
  private frame = 0;
  private tr: Running | null = null;
  /** called when a new scene takes over the screen (halfway through its entrance) */
  onShow?: (index: number) => void;

  constructor(
    private scenes: Scene[],
    private exits: Transition[],
    boot?: Transition,
  ) {
    if (boot) this.tr = { t: boot, start: 0, from: -1, to: 0, shown: false };
  }

  get length() {
    return this.scenes.length;
  }

  resize(g: Grid) {
    this.g = g;
    this.A = new Field(g.n);
    this.B = new Field(g.n);
    this.out = new Field(g.n);
    for (const s of this.scenes) s.setup?.(g);
    if (this.tr) {
      // per-grid transition state is gone; land on the scene it was heading to
      this.idx = this.tr.to;
      this.start = this.tr.start;
      this.tr = null;
      this.onShow?.(this.idx);
    }
  }

  /** The scene on screen, and how far through its time it is (0..1). */
  showing(): { index: number; progress: number } {
    if (this.tr?.shown) {
      const s = this.scenes[this.tr.to];
      return { index: this.tr.to, progress: Math.min(1, (this.clock - this.tr.start) / s.hold) };
    }
    const s = this.scenes[this.idx];
    return { index: this.idx, progress: Math.min(1, (this.clock - this.start) / s.hold) };
  }

  accent() {
    return this.scenes[this.showing().index].accent;
  }

  /** Jump to a scene through the current scene's exit. */
  go(to: number) {
    if (!this.g || this.tr || to === this.idx) return;
    this.begin(((to % this.length) + this.length) % this.length);
  }

  step(dt: number): Field {
    const g = this.g;
    if (!g) return this.out;
    this.clock += dt;
    this.frame++;
    const cur = this.scenes[this.idx];
    if (!this.tr && this.length > 1 && this.clock - this.start >= cur.hold) this.begin((this.idx + 1) % this.length);

    const tr = this.tr;
    if (tr) {
      const e = this.clock - tr.start;
      const p = e / tr.t.dur;
      if (p >= 1) {
        this.idx = tr.to;
        this.start = tr.start;
        this.tr = null;
        if (!tr.shown) this.onShow?.(tr.to);
      } else {
        if (!tr.shown && p >= 0.5) {
          tr.shown = true;
          this.onShow?.(tr.to);
        }
        const k = this.ctx(tr.from, tr.to);
        this.A.clear();
        if (tr.from >= 0) this.scenes[tr.from].draw(this.A, this.clock - this.start, g, k);
        this.B.clear();
        this.scenes[tr.to].draw(this.B, e, g, k);
        tr.t.draw(this.out, this.A, this.B, p, e, g, k);
        return this.out;
      }
    }

    const k = this.ctx(this.idx, this.idx);
    this.A.clear();
    this.scenes[this.idx].draw(this.A, this.clock - this.start, g, k);
    return this.A;
  }

  private ctx(from: number, to: number): Ctx {
    return {
      frame: this.frame,
      accentA: this.scenes[from < 0 ? to : from].accent,
      accentB: this.scenes[to].accent,
    };
  }

  private begin(to: number) {
    const g = this.g;
    if (!g) return;
    const from = this.idx;
    const t = this.exits[from % this.exits.length];
    const k = this.ctx(from, to);
    // the outgoing scene now, and the incoming one as it will look when the transition ends
    this.A.clear();
    this.scenes[from].draw(this.A, this.clock - this.start, g, k);
    this.B.clear();
    this.scenes[to].draw(this.B, t.dur * 0.85, g, k);
    t.begin?.(this.A, this.B, g);
    this.tr = { t, start: this.clock, from, to, shown: false };
  }
}
