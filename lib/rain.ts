import { STOREFRONT } from "./config";

type Streak = { x: number; y: number; pace: number };
type Splash = { x: number; y: number; born: number };

export type RainSpec = {
  fadeFrom: number;
  fadeTo: number;
  slant: number;
  sway?: number;
  layers: readonly { count: number; length: number; speed: number; width: number; alpha: number }[];
  splash: { count: number; top: number; seconds: number; radius: number; squash: number; alpha: number; width: number };
};

export class Rain {
  private ctx: CanvasRenderingContext2D | null;
  private layers: Streak[][];
  private splashes: Splash[];
  private raf = 0;
  private last = 0;
  private level = 1;
  private visible = false;
  private color = "";
  private tilt = 0;

  constructor(
    private canvas: HTMLCanvasElement,
    private dpr: number,
    share: number,
    private spec: RainSpec = STOREFRONT.rain,
  ) {
    const rain = spec;
    this.ctx = canvas.getContext("2d");
    this.layers = rain.layers.map((l) => Array.from({ length: Math.round(l.count * share) }, () => ({ x: this.across(), y: Math.random() * (1 + l.length), pace: 0.85 + Math.random() * 0.3 })));
    this.splashes = Array.from({ length: Math.round(rain.splash.count * share) }, () => this.land(Math.random()));
  }

  resize() {
    this.color = getComputedStyle(this.canvas).color;
    this.canvas.width = Math.round(this.canvas.clientWidth * this.dpr);
    this.canvas.height = Math.round(this.canvas.clientHeight * this.dpr);
    this.draw();
  }

  show(visible: boolean) {
    this.visible = visible;
    this.run();
  }

  progress(p: number) {
    const rain = this.spec;
    this.level = Math.min(1, Math.max(0, (rain.fadeTo - p) / (rain.fadeTo - rain.fadeFrom)));
    this.run();
  }

  lean(tilt: number) {
    this.tilt = tilt;
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.visible = false;
  }

  private across() {
    const { slant, sway = 0 } = this.spec;
    return Math.random() * (1 + Math.abs(slant) + 2 * sway) - sway + Math.min(0, slant);
  }

  private land(age = 0): Splash {
    const rain = this.spec;
    return { x: Math.random(), y: rain.splash.top + Math.random() * (1 - rain.splash.top), born: -age };
  }

  private run() {
    if (this.raf || !this.visible || !this.level) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, now - this.last) / 1000);
    this.last = now;
    const rain = this.spec;
    rain.layers.forEach((l, i) => {
      for (const s of this.layers[i]) {
        s.y += l.speed * s.pace * dt;
        if (s.y <= 1 + l.length) continue;
        s.y = 0;
        s.x = this.across();
      }
    });
    this.splashes.forEach((s, i) => {
      s.born -= dt / rain.splash.seconds;
      if (s.born < -1) this.splashes[i] = this.land();
    });
    this.draw();
    this.raf = this.visible && this.level ? requestAnimationFrame(this.tick) : 0;
  };

  private draw() {
    const { ctx, spec: rain } = this;
    const slant = rain.slant + this.tilt;
    if (!ctx) return;
    const { width: w, height: h } = this.canvas;
    ctx.clearRect(0, 0, w, h);
    if (!this.level) return;
    ctx.strokeStyle = this.color;
    ctx.lineCap = "round";
    rain.layers.forEach((l, i) => {
      ctx.globalAlpha = l.alpha * this.level;
      ctx.lineWidth = l.width * this.dpr;
      ctx.beginPath();
      for (const s of this.layers[i]) {
        const x = (s.x - s.y * slant) * w;
        ctx.moveTo(x, s.y * h);
        ctx.lineTo(x + l.length * slant * w, (s.y - l.length) * h);
      }
      ctx.stroke();
    });
    ctx.lineWidth = rain.splash.width * this.dpr;
    for (const s of this.splashes) {
      const t = -s.born;
      const depth = 0.4 + (s.y - rain.splash.top) / (1 - rain.splash.top);
      const r = t * rain.splash.radius * h * depth;
      ctx.globalAlpha = (1 - t) * rain.splash.alpha * this.level * this.level;
      ctx.beginPath();
      ctx.ellipse(s.x * w, s.y * h, r, r * rain.splash.squash, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
