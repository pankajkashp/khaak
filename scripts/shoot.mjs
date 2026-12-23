import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3123";
const out = process.argv[3] ?? "reports/shots";
const views = [
  { name: "desktop", viewport: { width: 1440, height: 900 }, isMobile: false },
  { name: "mobile", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
];

async function isUp(url) {
  try {
    const res = await fetch(url);
    return res.ok;
  } catch {
    return false;
  }
}

let server = null;
if (!(await isUp(base))) {
  const port = new URL(base).port || "3000";
  console.log(`No server at ${base}, starting next start on port ${port}`);
  server = spawn("npx", ["next", "start", "-p", port], { stdio: "ignore" });
  const deadline = Date.now() + 30000;
  while (!(await isUp(base))) {
    if (Date.now() > deadline) {
      server.kill();
      throw new Error("Server did not start. Run npm run build first.");
    }
    await new Promise((r) => setTimeout(r, 500));
  }
}

await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome" });
try {
  for (const v of views) {
    const page = await browser.newPage({ viewport: v.viewport, isMobile: v.isMobile, hasTouch: v.hasTouch, deviceScaleFactor: v.deviceScaleFactor ?? 1 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(base, { waitUntil: "networkidle" });
    await page.waitForTimeout(3200);
    await page.screenshot({ path: `${out}/${v.name}-fold.png` });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.screenshot({ path: `${out}/${v.name}-full.png`, fullPage: true });
    console.log(v.name, errors.length ? errors : "no console errors");
    await page.close();
  }
} finally {
  await browser.close();
  server?.kill();
}
