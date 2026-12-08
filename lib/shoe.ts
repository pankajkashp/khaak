import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { MeshSurfaceSampler } from "three/addons/math/MeshSurfaceSampler.js";
import { PARTICLES } from "./config";

type Cmd = readonly (string | number)[];

const PROFILE: Record<"upper" | "midsole" | "outsole", readonly Cmd[]> = {
  upper: [
    ["M", 40, 200],
    ["C", 36, 178, 52, 164, 84, 156],
    ["C", 130, 146, 190, 132, 240, 112],
    ["C", 285, 94, 320, 76, 352, 68],
    ["C", 372, 64, 388, 72, 404, 84],
    ["C", 418, 94, 436, 90, 452, 74],
    ["C", 462, 64, 470, 52, 482, 46],
    ["L", 498, 42],
    ["C", 508, 44, 510, 56, 512, 66],
    ["C", 528, 92, 538, 130, 540, 168],
    ["L", 540, 200],
  ],
  midsole: [
    ["M", 30, 198],
    ["L", 546, 198],
    ["C", 556, 206, 558, 222, 552, 232],
    ["L", 64, 232],
    ["C", 44, 232, 30, 222, 28, 210],
  ],
  outsole: [
    ["M", 60, 232],
    ["L", 552, 232],
    ["C", 550, 240, 540, 246, 526, 246],
    ["L", 76, 246],
    ["C", 66, 246, 60, 240, 60, 232],
  ],
};

const LINES: Record<string, readonly Cmd[]> = {
  shield: [
    ["M", 34, 196],
    ["C", 60, 176, 110, 172, 150, 182],
    ["C", 190, 192, 240, 176, 290, 160],
    ["C", 320, 152, 350, 168, 372, 186],
  ],
  eyestay: [
    ["M", 196, 134],
    ["C", 250, 116, 300, 92, 352, 72],
  ],
  heelCounter: [
    ["M", 458, 76],
    ["C", 470, 120, 478, 160, 486, 198],
  ],
  collar: [
    ["M", 352, 68],
    ["C", 372, 64, 388, 72, 404, 84],
    ["C", 418, 94, 436, 90, 452, 74],
  ],
  grooveA: [
    ["M", 70, 212],
    ["L", 520, 212],
  ],
  grooveB: [
    ["M", 90, 222],
    ["L", 530, 222],
  ],
};

const LACES = { from: [216, 126], to: [336, 78], count: 6, length: 16 } as const;

function toPath<T extends THREE.Path>(cmds: readonly Cmd[], target: T) {
  for (const c of cmds) {
    const n = c.slice(1) as number[];
    const p = n.map((v, i) => (i % 2 === 1 ? -v : v));
    if (c[0] === "M") target.moveTo(p[0], p[1]);
    if (c[0] === "L") target.lineTo(p[0], p[1]);
    if (c[0] === "C") target.bezierCurveTo(p[0], p[1], p[2], p[3], p[4], p[5]);
  }
  return target;
}

function shapeFrom(cmds: readonly Cmd[]) {
  const s = toPath(cmds, new THREE.Shape());
  s.closePath();
  return s;
}

function extruded(cmds: readonly Cmd[], depth: number) {
  return new THREE.ExtrudeGeometry(shapeFrom(cmds), {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.2,
    bevelSize: depth * 0.12,
    bevelSegments: 3,
    curveSegments: 32,
  }).translate(0, 0, -depth / 2);
}

function positionsOnly(geometries: THREE.BufferGeometry[]) {
  return geometries.map((g) => {
    const clean = new THREE.BufferGeometry();
    const source = g.index ? g.toNonIndexed() : g;
    clean.setAttribute("position", source.getAttribute("position"));
    return clean;
  });
}

function sampleSurface(geometry: THREE.BufferGeometry, count: number, out: number[]) {
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geometry)).build();
  const p = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    sampler.sample(p);
    out.push(p.x, p.y, p.z);
  }
}

function sampleCurve(cmds: readonly Cmd[], count: number, depth: number, spread: number, out: number[]) {
  const path = toPath(cmds, new THREE.Path());
  const pts = path.getSpacedPoints(Math.max(2, count));
  for (let i = 0; i < count; i++) {
    const p = pts[Math.floor(Math.random() * pts.length)];
    out.push(p.x + (Math.random() - 0.5) * spread, p.y + (Math.random() - 0.5) * spread, (Math.random() - 0.5) * depth);
  }
}

function normalizeCloud(positions: Float32Array) {
  const box = new THREE.Box3().setFromArray(positions);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = (positions[i] - center.x) / size.x;
    positions[i + 1] = (positions[i + 1] - center.y) / size.x;
    positions[i + 2] = (positions[i + 2] - center.z) / size.x;
  }
  return positions;
}

export type Cloud = { positions: Float32Array; accent: Float32Array; count: number };

export function placeholderCloud(count: number): Cloud {
  const mix = PARTICLES.placeholder;
  const depth = mix.widthUnits * PARTICLES.depth;
  const body: number[] = [];
  const accent: number[] = [];
  const surface = Math.round(count * mix.surface);
  const contour = Math.round(count * mix.contour);
  const detail = Math.round(count * mix.detail);
  const laces = count - surface - contour - detail;

  const solids = positionsOnly([extruded(PROFILE.upper, depth * mix.upperDepth), extruded(PROFILE.midsole, depth), extruded(PROFILE.outsole, depth)]);
  sampleSurface(mergeGeometries(solids) as THREE.BufferGeometry, surface, body);

  const outlines = [PROFILE.upper, PROFILE.midsole, PROFILE.outsole];
  outlines.forEach((o) => sampleCurve(o, Math.round(contour / outlines.length), depth, mix.spread, body));

  const details = Object.values(LINES);
  details.forEach((d) => sampleCurve(d, Math.round(detail / details.length), depth * mix.detailDepth, mix.spread, body));

  const bodyCount = body.length / 3;
  for (let i = 0; i < bodyCount; i++) accent.push(0);

  const perLace = Math.floor(laces / LACES.count);
  for (let l = 0; l < LACES.count; l++) {
    const t = l / (LACES.count - 1);
    const cx = LACES.from[0] + (LACES.to[0] - LACES.from[0]) * t;
    const cy = LACES.from[1] + (LACES.to[1] - LACES.from[1]) * t;
    const ex = LACES.to[0] - LACES.from[0];
    const ey = LACES.to[1] - LACES.from[1];
    const el = Math.hypot(ex, ey);
    const nx = (-ey / el) * (LACES.length / 2);
    const ny = (ex / el) * (LACES.length / 2);
    const seg: Cmd[] = [
      ["M", cx - nx, cy - ny],
      ["L", cx + nx, cy + ny],
    ];
    const before = body.length;
    sampleCurve(seg, perLace, depth * mix.detailDepth, mix.laceSpread, body);
    for (let i = before; i < body.length; i += 3) accent.push(1);
  }

  const positions = normalizeCloud(new Float32Array(body));
  return { positions, accent: new Float32Array(accent), count: positions.length / 3 };
}

export function cloudFromScene(scene: THREE.Object3D, count: number): Cloud {
  const parts: THREE.BufferGeometry[] = [];
  scene.updateMatrixWorld(true);
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.isMesh && mesh.geometry) parts.push(mesh.geometry.clone().applyMatrix4(mesh.matrixWorld));
  });
  const out: number[] = [];
  sampleSurface(mergeGeometries(positionsOnly(parts)) as THREE.BufferGeometry, count, out);
  const positions = normalizeCloud(new Float32Array(out));
  return { positions, accent: new Float32Array(count), count };
}

function hueSatLum(r: number, g: number, b: number) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d === 0) return { h: 0, s: 0, l };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: (h * 60 + 360) % 360, s, l };
}

export async function cloudFromImage(url: string, count: number): Promise<Cloud> {
  const cfg = PARTICLES.image;
  const img = new Image();
  img.src = url;
  await img.decode();
  const w = cfg.sampleWidth;
  const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return placeholderCloud(count);
  ctx.drawImage(img, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;
  const lum = new Float32Array(w * h);
  const alpha = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    lum[i] = (0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2]) / 255;
    alpha[i] = px[i * 4 + 3] / 255;
  }
  const weights = new Float32Array(w * h);
  const accentFlag = new Uint8Array(w * h);
  let total = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const inside = x > 0 && y > 0 && x < w - 1 && y < h - 1 && alpha[i] >= cfg.alphaMin;
      if (!inside) {
        weights[i] = total;
        continue;
      }
      const edge = Math.abs(lum[i + 1] - lum[i - 1]) + Math.abs(lum[i + w] - lum[i - w]);
      const dark = Math.pow(1 - lum[i], cfg.darkGamma);
      const wgt = cfg.base + cfg.edge * edge + cfg.dark * dark;
      const { h: hue, s, l } = hueSatLum(px[i * 4] / 255, px[i * 4 + 1] / 255, px[i * 4 + 2] / 255);
      accentFlag[i] = hue >= cfg.accentHue[0] && hue <= cfg.accentHue[1] && s >= cfg.accentSat && l >= cfg.accentLum[0] && l <= cfg.accentLum[1] ? 1 : 0;
      total += wgt;
      weights[i] = total;
    }
  }
  const positions = new Float32Array(count * 3);
  const accent = new Float32Array(count);
  const depth = cfg.depth;
  for (let n = 0; n < count; n++) {
    const target = Math.random() * total;
    let lo = 0;
    let hi = weights.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (weights[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const x = (lo % w) + Math.random() - 0.5;
    const y = Math.floor(lo / w) + Math.random() - 0.5;
    positions[n * 3] = x;
    positions[n * 3 + 1] = -y;
    positions[n * 3 + 2] = (Math.random() - 0.5) * depth * w;
    accent[n] = accentFlag[lo];
  }
  return { positions: normalizeCloud(positions), accent, count };
}
