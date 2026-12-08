export type FrameSet = {
  dir: string;
  count: number;
  pad: number;
  ext: string;
};

export const STORE_FRAMES = {
  desktop: { dir: "/frames/store/desktop", count: 0, pad: 4, ext: "webp" },
  mobile: { dir: "/frames/store/mobile", count: 0, pad: 4, ext: "webp" },
} as const satisfies Record<string, FrameSet>;

export function frameUrl(set: FrameSet, index: number) {
  return `${set.dir}/${String(index + 1).padStart(set.pad, "0")}.${set.ext}`;
}
