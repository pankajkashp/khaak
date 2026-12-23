import { STOREFRONT } from "./config";

export type FrameSet = {
  dir: string;
  count: number;
  pad: number;
  ext: string;
  width: number;
  height: number;
};

export const STORE_FRAMES = {
  desktop: { dir: "/frames/store/desktop", count: 144, pad: 4, ext: "webp", width: 1600, height: 900 },
  mobile: { dir: "/frames/store/mobile", count: 144, pad: 4, ext: "webp", width: 720, height: 1280 },
} as const satisfies Record<string, FrameSet>;

export function frameUrl(set: FrameSet, index: number) {
  return `${set.dir}/${String(index + 1).padStart(set.pad, "0")}.${set.ext}`;
}

export function loadOrder(count: number, coarse: number) {
  const seen = new Set<number>();
  for (let step = coarse; step >= 1; step = Math.floor(step / 2)) {
    for (let i = 0; i < count; i += step) seen.add(i);
  }
  return [...seen];
}

export class FramePlayer {
  private blobs: (Blob | undefined)[];
  private bitmaps = new Map<number, ImageBitmap>();
  private decoding = new Set<number>();
  private abort = new AbortController();
  private ctx: CanvasRenderingContext2D | null;
  private position = 0;
  private direction = 1;
  private painted = "";
  private timer = 0;
  private idle = 0;
  private raf = 0;
  private stir = () => {};
  private stirred = new Promise<void>((resolve) => {
    this.stir = resolve;
  });

  constructor(
    private set: FrameSet,
    private canvas: HTMLCanvasElement,
    private dpr: number,
  ) {
    this.blobs = new Array(set.count);
    this.ctx = canvas.getContext("2d", { alpha: true });
  }

  async load(coarse: number, parallel: number) {
    const order = loadOrder(this.set.count, coarse);
    const first = Math.ceil(this.set.count / coarse);
    this.idle = window.setTimeout(this.stir, STOREFRONT.buffer.idleMs);
    await this.pull(order.slice(0, first), parallel);
    await this.stirred;
    await this.pull(order.slice(first), parallel);
  }

  private async pull(queue: number[], parallel: number) {
    const { signal } = this.abort;
    const worker = async () => {
      while (queue.length && !signal.aborted) {
        const index = queue.shift()!;
        try {
          const response = await fetch(frameUrl(this.set, index), { signal });
          if (!response.ok) continue;
          this.blobs[index] = await response.blob();
        } catch {
          continue;
        }
        this.fill();
      }
    };
    await Promise.all(Array.from({ length: parallel }, worker));
  }

  resize() {
    const { clientWidth, clientHeight } = this.canvas;
    this.canvas.width = Math.round(clientWidth * this.dpr);
    this.canvas.height = Math.round(clientHeight * this.dpr);
    this.painted = "";
    this.draw();
  }

  seek(progress: number) {
    const next = Math.min(1, Math.max(0, progress)) * (this.set.count - 1);
    if (next !== this.position) {
      this.direction = Math.sign(next - this.position);
      this.stir();
    }
    this.position = next;
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.timer);
    this.timer = window.setTimeout(this.settle, STOREFRONT.buffer.settleMs);
    this.fill();
    this.draw();
  }

  destroy() {
    this.abort.abort();
    this.stir();
    window.clearTimeout(this.idle);
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.timer);
    this.bitmaps.forEach((b) => b.close());
    this.bitmaps.clear();
    this.blobs = [];
  }

  private settle = () => {
    const gap = Math.round(this.position) - this.position;
    if (Math.abs(gap) < STOREFRONT.buffer.settleSnap) {
      this.position += gap;
      this.draw();
      return;
    }
    this.position += gap * STOREFRONT.buffer.settleEase;
    this.draw();
    this.raf = requestAnimationFrame(this.settle);
  };

  private wanted() {
    const { ahead, behind, anchor } = STOREFRONT.buffer;
    const here = Math.floor(this.position);
    const list: number[] = [];
    for (let d = 0; d <= ahead; d++) {
      list.push(here + d * this.direction);
      if (d <= behind) list.push(here - d * this.direction);
    }
    for (let i = 0; i < this.set.count; i += anchor) list.push(i);
    return [...new Set(list)].filter((i) => i >= 0 && i < this.set.count);
  }

  private fill() {
    const wanted = this.wanted();
    const keep = new Set(wanted);
    this.bitmaps.forEach((bitmap, i) => {
      if (keep.has(i)) return;
      bitmap.close();
      this.bitmaps.delete(i);
    });
    for (const i of wanted) {
      if (this.decoding.size >= STOREFRONT.buffer.decoders) return;
      const blob = this.blobs[i];
      if (!blob || this.bitmaps.has(i) || this.decoding.has(i)) continue;
      this.decoding.add(i);
      createImageBitmap(blob)
        .then((bitmap) => {
          if (this.abort.signal.aborted) return bitmap.close();
          this.bitmaps.set(i, bitmap);
          this.draw();
        })
        .catch(() => {
          this.blobs[i] = undefined;
        })
        .finally(() => {
          this.decoding.delete(i);
          if (!this.abort.signal.aborted) this.fill();
        });
    }
  }

  private nearest(index: number) {
    let best = -1;
    for (const i of this.bitmaps.keys()) if (best < 0 || Math.abs(i - index) < Math.abs(best - index)) best = i;
    return best;
  }

  private paint(bitmap: ImageBitmap, alpha: number) {
    const { width, height } = this.canvas;
    const scale = Math.max(width / bitmap.width, height / bitmap.height);
    const w = bitmap.width * scale;
    const h = bitmap.height * scale;
    this.ctx!.globalAlpha = alpha;
    this.ctx!.drawImage(bitmap, (width - w) / 2, (height - h) / 2, w, h);
  }

  private draw() {
    if (!this.ctx) return;
    const base = Math.floor(this.position);
    const blend = this.position - base;
    const from = this.bitmaps.get(base);
    const to = this.bitmaps.get(base + 1);
    const steps = STOREFRONT.buffer.blendSteps;
    const mix = from && to ? Math.round(blend * steps) / steps : 0;
    const only = from ? base : this.nearest(this.position);
    const key = `${only}:${mix}`;
    if (only < 0 || key === this.painted) return;
    this.paint(this.bitmaps.get(only)!, 1);
    if (mix && to) this.paint(to, mix);
    this.painted = key;
  }
}
