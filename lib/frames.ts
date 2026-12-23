export type FrameSet = {
  dir: string;
  count: number;
  pad: number;
  ext: string;
  width: number;
  height: number;
};

export const STORE_FRAMES = {
  desktop: { dir: "/frames/store/desktop", count: 96, pad: 4, ext: "webp", width: 1440, height: 810 },
  mobile: { dir: "/frames/store/mobile", count: 96, pad: 4, ext: "webp", width: 608, height: 1080 },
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
  private images: (HTMLImageElement | undefined)[];
  private cancelled = false;
  private wanted = 0;
  private drawn = -1;

  constructor(
    private set: FrameSet,
    private canvas: HTMLCanvasElement,
    private dpr: number,
  ) {
    this.images = new Array(set.count);
  }

  async load(coarse: number, parallel: number) {
    const queue = loadOrder(this.set.count, coarse);
    const worker = async () => {
      while (queue.length && !this.cancelled) {
        const index = queue.shift()!;
        const image = new Image();
        image.decoding = "async";
        image.src = frameUrl(this.set, index);
        try {
          await image.decode();
        } catch {
          continue;
        }
        if (this.cancelled) return;
        this.images[index] = image;
        if (Math.abs(index - this.wanted) < Math.abs(this.drawn - this.wanted) || this.drawn < 0) this.draw(this.wanted);
      }
    };
    await Promise.all(Array.from({ length: parallel }, worker));
  }

  resize() {
    const { clientWidth, clientHeight } = this.canvas;
    this.canvas.width = Math.round(clientWidth * this.dpr);
    this.canvas.height = Math.round(clientHeight * this.dpr);
    this.drawn = -1;
    this.draw(this.wanted);
  }

  seek(progress: number) {
    this.wanted = Math.round(Math.min(1, Math.max(0, progress)) * (this.set.count - 1));
    this.draw(this.wanted);
  }

  destroy() {
    this.cancelled = true;
    this.images = [];
  }

  private nearest(index: number) {
    for (let d = 0; d < this.set.count; d++) {
      if (this.images[index - d]) return index - d;
      if (this.images[index + d]) return index + d;
    }
    return -1;
  }

  private draw(index: number) {
    const found = this.nearest(index);
    const image = this.images[found];
    const ctx = this.canvas.getContext("2d");
    if (!image || !ctx || found === this.drawn) return;
    const { width, height } = this.canvas;
    const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
    this.drawn = found;
  }
}
