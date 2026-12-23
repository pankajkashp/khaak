import { createServer } from "node:http";
import { mkdir, readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { CITIES, RAIN, STORE, WALKED } from "./studio/shots.mjs";

const root = process.cwd();
const only = process.argv[2] ?? "all";
const preview = process.argv[3];
const types = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
const server = createServer(async (req, res) => {
  const file = normalize(join(root, decodeURIComponent(new URL(req.url, "http://x").pathname)));
  if (!file.startsWith(root)) return res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.on("pageerror", (e) => console.error(e.message));
page.on("console", (m) => ["error", "warning"].includes(m.type()) && console.error(m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/scripts/studio/index.html`);
await page.waitForFunction(() => window.ready);

const shoot = async (p) => Buffer.from((await page.evaluate((v) => window.studio.frame(v), p)).split(",")[1], "base64");
const want = (name) => only === "all" || only === name;

async function stills(list, dir) {
  await mkdir(dir, { recursive: true });
  for (const s of list) {
    const scale = 1.5;
    await page.evaluate(([c, w, h]) => window.studio.still(c, w, h), [s, s.size[0] * scale, s.size[1] * scale]);
    const info = await sharp(await shoot(0)).resize(s.size[0], s.size[1]).webp({ quality: s.quality ?? 78, effort: 6 }).toFile(`${dir}/${s.name}.webp`);
    console.log(s.name, Math.round(info.size / 1024), "KB");
  }
}

try {
  if (want("rain")) await stills(RAIN, "public/images/rain");
  if (want("cities")) await stills(CITIES, "public/images/streets");
  if (want("walked")) await stills(WALKED, "public/images/walked");
  if (only === "all" || only.startsWith("store")) {
    for (const [name, set] of Object.entries(STORE.sets)) {
      if (only.startsWith("store-") && only !== `store-${name}`) continue;
      const dir = preview ? `${preview}/${name}` : `public/frames/store/${name}`;
      await mkdir(dir, { recursive: true });
      const [w, h] = set.size;
      await page.evaluate(([a, b]) => window.studio.store(a, b), [w * 1.5, h * 1.5]);
      let total = 0;
      const count = preview ? 6 : STORE.count;
      for (let i = 0; i < count; i++) {
        const info = await sharp(await shoot(i / (count - 1))).resize(w, h).webp({ quality: set.quality, effort: 5 }).toFile(`${dir}/${String(i + 1).padStart(4, "0")}.webp`);
        total += info.size;
      }
      console.log(name, count, "frames", (total / 1048576).toFixed(2), "MB");
    }
  }
} finally {
  await browser.close();
  server.close();
}
