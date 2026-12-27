import { WALK } from "./config";

const { gait, cities, holds } = WALK;
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export type Pose = { x: number; lift: number; turn: number };

export function footAt(phase: number): Pose {
  const t = phase - Math.floor(phase);
  if (t < gait.stance) {
    const k = t / gait.stance;
    const landing = Math.max(0, 1 - k / gait.landing);
    const leaving = Math.max(0, (k - gait.leaving) / (1 - gait.leaving));
    return { x: 2 * k - 1, lift: 0, turn: gait.strike * landing - gait.push * leaving * leaving };
  }
  const u = (t - gait.stance) / (1 - gait.stance);
  return { x: 1 - 2 * smooth(u), lift: Math.sin(u * Math.PI) * gait.lift, turn: lerp(-gait.push, gait.strike, smooth(u)) };
}

export const strideShare = gait.stance / 2;

const last = cities.length - 1;

export function cityAt(progress: number) {
  const t = (progress - holds.start) / (1 - holds.start - holds.end);
  return Math.min(1, Math.max(0, t)) * last;
}

export function scrollFor(city: number) {
  return holds.start + (city / last) * (1 - holds.start - holds.end);
}
