import { access, mkdir } from "node:fs/promises";
import sharp from "sharp";

const W = 1600;
const H = 793;
const SRC = "public/images/shoe";
const LAYERS = "public/images/layers";
const SKETCH = "public/images/sketch";
const WORK = "assets-src/derived";
const COLORS = { dust: "#e8dfd0", soot: "#141311", haldi: "#f2b11b", mitti: "#9c4224", baarish: "#1f3e4a" };
const SOOT = [20, 19, 17];
const UPPER_LINE = [[88, 500], [91, 533], [110, 550], [150, 568], [200, 583], [300, 601], [400, 613], [500, 617], [600, 617], [700, 616], [800, 613.5], [900, 608], [1000, 602], [1100, 599.5], [1160, 598], [1200, 596], [1300, 589], [1400, 579], [1450, 570], [1490, 557], [1498, 549]];
const SOLE_LINE = [[45, 613], [55, 620], [100, 648], [150, 670], [200, 687], [300, 708], [400, 718], [500, 724], [700, 724.5], [800, 723], [900, 721], [1000, 720], [1200, 719], [1300, 716], [1400, 710], [1500, 697], [1535, 684]];
const FOOTBED = "M112 560 C 250 588 420 600 610 598 C 760 596 850 566 990 562 C 1150 558 1330 560 1470 520 C 1484 532 1482 550 1470 560 C 1320 604 1130 600 990 604 C 850 608 760 634 600 634 C 420 634 220 616 118 582 C 108 576 106 566 112 560 Z";
const FOOTBED_TOP = "M112 560 C 250 588 420 600 610 598 C 760 596 850 566 990 562 C 1150 558 1330 560 1470 520 C 1484 532 1482 540 1472 544 C 1330 584 1130 576 990 580 C 850 584 760 612 606 613 C 420 614 240 602 114 568 Z";

const svg = (body, w = W, h = H) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`);
const path = (pts) => pts.map((p) => p.join(" ")).join("L");
const above = svg(`<path fill="#fff" d="M${UPPER_LINE[0][0]} 0L${path(UPPER_LINE)}L${W} 500L${W} 0Z"/>`);
const aboveSole = svg(`<path fill="#fff" d="M0 0L0 ${SOLE_LINE[0][1]}L${path(SOLE_LINE)}L${W} ${SOLE_LINE.at(-1)[1]}L${W} 0Z"/>`);

const webp = (input, file, quality = 84) => sharp(input).webp({ quality, alphaQuality: 90, effort: 6 }).toFile(file);
const cut = (input, mask, blend) => sharp(input).ensureAlpha().composite([{ input: mask, blend }]).png().toBuffer();
const rawOf = async (input) => (await sharp(input).ensureAlpha().raw().toBuffer());
const fromRaw = (data, w = W, h = H, channels = 4) => sharp(data, { raw: { width: w, height: h, channels } });

let seed = 7;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

async function alphaOf(input) {
  return sharp(input).ensureAlpha().extractChannel(3).raw().toBuffer();
}

async function layers(master) {
  await mkdir(LAYERS, { recursive: true });
  const upper = await cut(master, above, "dest-in");
  const soles = await cut(master, above, "dest-out");
  const midsole = await cut(soles, aboveSole, "dest-in");
  const outsole = await cut(soles, aboveSole, "dest-out");
  await webp(upper, `${LAYERS}/upper.webp`);
  await webp(midsole, `${LAYERS}/midsole.webp`);
  await webp(outsole, `${LAYERS}/outsole.webp`);

  const alpha = await alphaOf(upper);
  const rings = [0, 13, 26];
  const eroded = [];
  for (const r of rings) {
    eroded.push(r === 0 ? alpha : await fromRaw(alpha, W, H, 1).blur(r).extractChannel(0).raw().toBuffer());
  }
  const gray = await sharp(upper).flatten({ background: "#888" }).grayscale().blur(5).extractChannel(0).raw().toBuffer();
  const out = Buffer.alloc(W * H * 4);
  const base = [31, 62, 74];
  const edge = [232, 223, 208];
  for (let i = 0; i < W * H; i++) {
    if (alpha[i] < 8) continue;
    const y = Math.floor(i / W);
    let ply = 0;
    for (let k = 1; k < eroded.length; k++) {
      const d = Math.abs(eroded[k][i] - 205);
      ply = Math.max(ply, d < 9 ? 1 - d / 9 : 0);
    }
    const rim = Math.max(0, 1 - Math.abs(eroded[1][i] - 140) / 30);
    const weave = ((i % W) + y) % 9 < 1 || ((i % W) - y + H) % 9 < 1 ? 0.1 : 0;
    const light = (gray[i] / 255) * 0.35;
    const mix = Math.min(1, ply * 0.75 + rim * 0.7 + weave + light);
    for (let c = 0; c < 3; c++) out[i * 4 + c] = base[c] + (edge[c] - base[c]) * mix;
    out[i * 4 + 3] = (alpha[i] / 255) * (150 + mix * 90);
  }
  await webp(await fromRaw(out).png().toBuffer(), `${LAYERS}/membrane.webp`);

  let speck = "";
  for (let i = 0; i < 420; i++) speck += `<circle cx="${rand() * W}" cy="${500 + rand() * 150}" r="${0.7 + rand() * 1.6}" fill="${rand() > 0.5 ? COLORS.soot : COLORS.mitti}"/>`;
  const insole = svg(`<defs><clipPath id="c"><path d="${FOOTBED}"/></clipPath><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${COLORS.haldi}"/><stop offset="1" stop-color="${COLORS.haldi}" stop-opacity=".82"/></linearGradient><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="${COLORS.soot}" stop-opacity="0"/><stop offset="1" stop-color="${COLORS.soot}" stop-opacity=".28"/></linearGradient></defs>
    <path d="${FOOTBED}" fill="${COLORS.dust}"/><g clip-path="url(#c)">${speck}</g><path d="${FOOTBED}" fill="url(#s)"/>
    <path d="${FOOTBED_TOP}" fill="${COLORS.soot}"/><path d="${FOOTBED_TOP}" fill="url(#g)"/>
    <path d="M128 570 C 260 598 420 608 608 606 C 760 604 850 575 990 571 C 1140 567 1320 570 1468 532" fill="none" stroke="${COLORS.dust}" stroke-width="2.4" stroke-dasharray="11 6"/>`);
  await webp(insole, `${LAYERS}/insole.webp`);
}

async function noise(scale, blur) {
  const w = Math.ceil(W / scale);
  const h = Math.ceil(H / scale);
  const n = Buffer.alloc(w * h);
  for (let i = 0; i < n.length; i++) n[i] = rand() * 255;
  const small = await fromRaw(n, w, h, 1).blur(blur).normalise().png().toBuffer();
  return sharp(small).resize(W, H, { fit: "fill", kernel: "cubic" }).extractChannel(0).raw().toBuffer();
}

function fill(plane, hard) {
  const levels = [16, 8, 4, 2, 1];
  const out = Float32Array.from(plane);
  let sum = 0;
  let n = 0;
  for (let i = 0; i < hard.length; i++) if (!hard[i] && plane[i] !== 205) { sum += plane[i]; n++; }
  for (let i = 0; i < hard.length; i++) if (hard[i]) out[i] = sum / n;
  for (const step of levels) {
    for (let pass = 0; pass < 260; pass++) {
      for (let y = step; y < H - step; y += 1) {
        if ((y + pass) % step) continue;
        for (let x = step; x < W - step; x++) {
          const i = y * W + x;
          if (hard[i]) out[i] = (out[i - step] + out[i + step] + out[i - step * W] + out[i + step * W]) / 4;
        }
      }
    }
  }
  return out;
}

async function soaked(master) {
  const src = await rawOf(master);
  const red = Buffer.alloc(W * H);
  for (let i = 0; i < W * H; i++) red[i] = src[i * 4 + 3] > 8 ? Math.max(src[i * 4], src[i * 4 + 1], src[i * 4 + 2]) : 205;
  const mask = await sharp(svg(`<rect width="${W}" height="${H}" fill="#000"/><g fill="#fff"><path d="M740 590 C 735 440 860 370 1035 325 C 1050 470 990 625 830 622 C 780 620 750 612 740 590Z"/><path d="M1290 325 H1490 V410 H1290Z"/><path d="M850 75 H1075 V215 H850Z"/><path d="M535 390 H650 V545 H535Z"/></g>`)).blur(7).extractChannel(0).raw().toBuffer();
  const hard = Uint8Array.from(mask, (v, i) => (v > 90 && src[i * 4 + 3] > 200 ? 1 : 0));
  const flat = fill(red, hard);
  const big = await noise(90, 1.2);
  const small = await noise(22, 1);
  const grain = await noise(2, 0.6);
  const out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const a = src[i * 4 + 3];
    if (!a) continue;
    const x = i % W;
    const y = Math.floor(i / W);
    const m = mask[i] / 255;
    const weave = ((((x >> 1) + (y >> 1)) % 2 ? 5 : -5) + (grain[i] - 128) * 0.12) * m;
    const v = red[i] * (1 - m) + (flat[i] + weave) * m;
    const rise = Math.min(1, Math.max(0, (y - 120) / 430));
    const patch = (big[i] * 0.7 + small[i] * 0.3) / 255;
    const wet = Math.min(1, Math.max(0, (rise * 1.15 + (patch - 0.5) * 1.7 - 0.42) * 3.2));
    const k = 0.86 - wet * 0.42;
    out[i * 4] = v * k * (1 - wet * 0.02);
    out[i * 4 + 1] = v * k * 0.95;
    out[i * 4 + 2] = v * k * 0.86;
    out[i * 4 + 3] = a;
  }
  await fromRaw(out).png().toFile(`${WORK}/soaked.png`);
}

async function beaded(master) {
  const alpha = await alphaOf(await cut(master, above, "dest-in"));
  const shell = await fromRaw(alpha, W, H, 1).blur(6).extractChannel(0).raw().toBuffer();
  let drops = "";
  let placed = 0;
  const taken = [];
  while (placed < 520) {
    const x = rand() * W;
    const y = rand() * 610;
    const i = Math.floor(y) * W + Math.floor(x);
    const r = 1.6 + Math.pow(rand(), 5) * 11;
    if (shell[i] < 235 || taken.some((t) => Math.hypot(t[0] - x, t[1] - y) < t[2] + r + 1.5)) continue;
    taken.push([x, y, r]);
    placed++;
    const ry = r * (1.05 + rand() * 0.25);
    if (r > 6 && rand() > 0.45) drops += `<path d="M${x} ${y}v${-(30 + rand() * 70)}" stroke="${COLORS.soot}" stroke-opacity=".16" stroke-width="${r * 0.9}" stroke-linecap="round"/>`;
    drops += `<ellipse cx="${x + r * 0.15}" cy="${y + r * 0.35}" rx="${r}" ry="${ry}" fill="${COLORS.soot}" opacity=".38"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="url(#d)"/><ellipse cx="${x - r * 0.32}" cy="${y - r * 0.42}" rx="${r * 0.26}" ry="${r * 0.2}" fill="#fff" opacity=".95"/>`;
  }
  const overlay = svg(`<defs><radialGradient id="d" cx=".5" cy=".75" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset=".55" stop-color="${COLORS.dust}" stop-opacity=".2"/><stop offset="1" stop-color="${COLORS.soot}" stop-opacity=".45"/></radialGradient></defs>${drops}`);
  await sharp(master).composite([{ input: overlay, blend: "atop" }]).png().toFile(`${WORK}/beaded.png`);
}

async function sketch(master) {
  await mkdir(SKETCH, { recursive: true });
  const flat = sharp(master).flatten({ background: "#ffffff" });
  const lum = await flat.clone().removeAlpha().raw().toBuffer();
  const plane = Buffer.alloc(W * H);
  for (let i = 0; i < W * H; i++) plane[i] = lum[i * 3] * 0.25 + lum[i * 3 + 1] * 0.35 + lum[i * 3 + 2] * 0.4;
  const near = await fromRaw(plane, W, H, 1).blur(2.1).extractChannel(0).raw().toBuffer();
  const far = await fromRaw(plane, W, H, 1).blur(4.6).extractChannel(0).raw().toBuffer();
  const tone = await fromRaw(plane, W, H, 1).blur(9).extractChannel(0).raw().toBuffer();
  const alpha = await alphaOf(master);
  const soft = await fromRaw(alpha, W, H, 1).blur(2.4).extractChannel(0).raw().toBuffer();
  const out = Buffer.alloc(W * H * 4);
  for (let i = 0; i < W * H; i++) {
    const x = i % W;
    const y = Math.floor(i / W);
    const line = Math.min(1, Math.max(0, (far[i] - near[i] - 3.2) / 9));
    const outline = Math.max(0, 1 - Math.abs(soft[i] - 128) / 95);
    const d = (x + y) % 11;
    const hatch = alpha[i] > 128 && d < 2 && tone[i] < 128 ? 0.4 : 0;
    const cross = alpha[i] > 128 && (x - y + H) % 13 < 1.6 && tone[i] < 88 ? 0.34 : 0;
    const v = Math.min(1, Math.max(line, outline, hatch, cross));
    for (let c = 0; c < 3; c++) out[i * 4 + c] = SOOT[c];
    out[i * 4 + 3] = v * 235;
  }
  await webp(await fromRaw(out).png().toBuffer(), `${SKETCH}/sketch.webp`, 80);
}

const KEEP = {
  view_back: ["M452 640L500 660L1090 660L1120 640L1120 842L1078 850L1070 965L490 968L480 850L452 842Z"],
  view_inside: ["M106 535L300 566L700 596L1100 594L1486 528L1506 640L1480 700L700 728L92 700L92 640Z"],
};

async function cutout(name) {
  const w = W;
  const { data, info } = await sharp(`assets-src/${name}.png`).resize(w).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const h = info.height;
  const back = new Uint8Array(w * h);
  const keep = KEEP[name] ? await sharp(svg(`<rect width="${w}" height="${h}" fill="#000"/><path fill="#fff" d="${KEEP[name][0]}"/>`, w, h)).extractChannel(0).raw().toBuffer() : null;
  const isBack = (i) => {
    if (keep && keep[i] > 128) return false;
    const r = data[i * 3];
    const g = data[i * 3 + 1];
    const b = data[i * 3 + 2];
    const max = Math.max(r, g, b);
    const sat = (max - Math.min(r, g, b)) / (max || 1);
    const hue = ((g - b) / (r - Math.min(g, b) || 1)) * 60;
    return sat > 0.27 && sat < 0.66 && hue > 8 && hue < 25.5;
  };
  const stack = [];
  for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
  for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
  while (stack.length) {
    const i = stack.pop();
    if (back[i] || !isBack(i)) continue;
    back[i] = 1;
    const x = i % w;
    if (x > 0) stack.push(i - 1);
    if (x < w - 1) stack.push(i + 1);
    if (i >= w) stack.push(i - w);
    if (i < w * (h - 1)) stack.push(i + w);
  }
  const mask = Buffer.alloc(w * h);
  for (let i = 0; i < mask.length; i++) mask[i] = back[i] ? 0 : 255;
  const clean = await fromRaw(mask, w, h, 1).median(9).blur(1.6).extractChannel(0).raw().toBuffer();
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    out[i * 4] = data[i * 3];
    out[i * 4 + 1] = data[i * 3 + 1];
    out[i * 4 + 2] = data[i * 3 + 2];
    out[i * 4 + 3] = Math.max(0, Math.min(255, (clean[i] - 128) * 2.4));
  }
  await fromRaw(out, w, h).trim({ threshold: 1 }).png().toFile(`${WORK}/${name}.png`);
}

await mkdir(WORK, { recursive: true });
const master = await sharp(`${SRC}/haldi.webp`).ensureAlpha().png().toBuffer();
await layers(master);
await soaked(master);
await beaded(master);
await sketch(master);
for (const name of ["view34", "view_back", "view_inside"]) await cutout(name);
for (const id of ["haldi", "mitti", "baarish", "kaajal"]) await sharp(`${SRC}/${id}.webp`).png().toFile(`${WORK}/${id}.png`);
const FRAME = "public/frames/store/desktop/0001.webp";
await access(FRAME)
  .then(() => sharp(FRAME).resize(1200, 630, { fit: "cover" }).jpeg({ quality: 82, mozjpeg: true }).toFile("app/opengraph-image.jpg"))
  .catch(() => console.log("no storefront frame yet, social image skipped"));
console.log("derived");
