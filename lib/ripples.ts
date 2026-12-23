import { RAIN_TEST } from "./config";

type Drop = { x: number; y: number; born: number };

export class Ripples {
  private drops: Drop[] = [];
  private raf = 0;
  private ctx: CanvasRenderingContext2D | null;

  constructor(
    private canvas: HTMLCanvasElement,
    private color: string,
    private dpr: number,
  ) {
    this.ctx = canvas.getContext("2d");
  }

  resize() {
    this.canvas.width = Math.round(this.canvas.clientWidth * this.dpr);
    this.canvas.height = Math.round(this.canvas.clientHeight * this.dpr);
  }

  add(x: number, y: number) {
    const { limit } = RAIN_TEST.ripple;
    this.drops.push({ x, y, born: performance.now() });
    if (this.drops.length > limit) this.drops.shift();
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.drops = [];
  }

  private tick = (now: number) => {
    const ctx = this.ctx;
    if (!ctx) return;
    const { seconds, radius, squash, rings, gap, width } = RAIN_TEST.ripple;
    const { width: w, height: h } = this.canvas;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = this.color;
    this.drops = this.drops.filter((d) => now - d.born < seconds * 1000);
    for (const d of this.drops) {
      const t = (now - d.born) / (seconds * 1000);
      for (let k = 0; k < rings; k++) {
        const local = t - k * gap;
        if (local <= 0) continue;
        const depth = Math.max(0, d.y - RAIN_TEST.waterline) + 0.5;
        const r = (1 - Math.pow(1 - local, 2)) * radius * w * depth;
        ctx.globalAlpha = (1 - t) * (1 - k / rings);
        ctx.lineWidth = width * this.dpr;
        ctx.beginPath();
        ctx.ellipse(d.x * w, d.y * h, r, r * squash, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    this.raf = this.drops.length ? requestAnimationFrame(this.tick) : 0;
  };
}
