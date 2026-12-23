import { mkdir } from "node:fs/promises";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3123";
const out = process.argv[3] ?? "reports/sections";
const views = {
  desktop: { viewport: { width: 1440, height: 900 } },
  mobile: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  reduced: { viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" },
};
await mkdir(out, { recursive: true });
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? "chrome", args: ["--use-angle=metal"] });
const results = [];
const test = (view, name, ok, info = "") => results.push({ view, name, ok: Boolean(ok), info });

async function run(view, part) {
  const context = await browser.newContext(views[view]);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto(base, { waitUntil: "load" });
  await page.locator(".preloader").waitFor({ state: "detached", timeout: 15000 });
  const shot = (name) => page.screenshot({ path: `${out}/${view}-${name}.jpg`, type: "jpeg", quality: 72 });
  const top = (sel) => page.locator(sel).first().evaluate((el) => el.getBoundingClientRect().top + scrollY);
  const go = async (y, wait = 1100) => {
    await page.evaluate((v) => window.scrollTo({ top: v, behavior: "instant" }), y);
    await page.waitForTimeout(wait);
  };
  const vh = views[view].viewport.height;
  const pinned = async (sel, p) => {
    const h = await page.locator(sel).evaluate((el) => el.offsetHeight);
    await go((await top(sel)) + (h - vh) * p);
  };

  if (part === "top") {
  if (view !== "reduced") {
    const read = () => page.locator("#storefront canvas:not([data-rain])").evaluate((c) => Array.from(c.getContext("2d").getImageData(c.width / 2 - 20, c.height / 2 - 20, 40, 40).data).reduce((a, b) => a + b, 0));
    const seen = [];
    for (const [name, p] of [["s1-start", 0], ["s1-door", 0.5], ["s1-plinth", 0.9]]) {
      await pinned("#storefront", p);
      seen.push(await read());
      await shot(name);
    }
    test(view, "S1 frames change on scroll", new Set(seen).size === 3 && seen.every(Boolean), seen.join());
    await pinned("#storefront", 0.02);
    const drops = () => page.locator("#storefront [data-rain]").evaluate((c) => c.toDataURL().length + c.toDataURL().slice(-4000));
    const early = await drops();
    await page.waitForTimeout(300);
    test(view, "S1 rain keeps falling at rest", early !== (await drops()));
  } else await shot("s1");

  await go(await top("#hero"), 1500);
  await shot("s2");

  if (view === "desktop") {
    for (const [name, p] of [["s3-upper", 0.2], ["s3-midsole", 0.66], ["s3-closed", 1]]) {
      await pinned("#layers", p);
      await shot(name);
    }
    const y = await page.evaluate(() => scrollY);
    await page.locator("#layers ol button").nth(1).focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(1800);
    test(view, "S3 keyboard jumps to membrane", (await page.locator("#layers ol button").nth(1).getAttribute("aria-current")) === "step" && (await page.evaluate(() => scrollY)) < y);
  } else {
    await go((await top("#layers")) + (view === "mobile" ? 260 : 0));
    if (view === "mobile") {
      await page.locator("#layers ol").evaluate((el) => el.scrollTo({ left: el.children[2].offsetLeft }));
      await page.waitForTimeout(700);
      test(view, "S3 swipe selects a layer", (await page.locator("#layers [aria-current=step]").innerText()).toUpperCase().includes("INSOLE"));
    }
    await shot("s3");
  }

  await go(await top("#colorways"));
  await shot("s4");
  if (view === "desktop") {
    await page.locator("#colorways [role=radio]").nth(2).click();
    await page.waitForTimeout(2600);
    test(view, "S4 theme changes", (await page.locator("#colorways").getAttribute("data-theme")) === "baarish");
  }

  } else {
  await go((await top("#rain-test input")) - 60);
  const input = page.locator("#rain-test input");
  await input.focus();
  await page.keyboard.press("ArrowRight");
  test(view, "S5 arrow key moves slider", (await input.inputValue()) === "55", await input.inputValue());
  const box = await page.locator("#rain-test [data-cursor]").boundingBox();
  if (view === "mobile") await page.touchscreen.tap(box.x + box.width * 0.3, box.y + box.height * 0.75);
  else {
    await page.mouse.move(box.x + box.width * 0.55, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.75, { steps: 8 });
    await page.mouse.up();
  }
  await page.waitForTimeout(300);
  test(view, "S5 drag or tap moves slider", Number(await input.inputValue()) === 30, await input.inputValue());
  await shot("s5");

  await go((await top("#sketch")) + (view === "mobile" ? 60 : 0));
  const lens = page.locator("#sketch [role=group]");
  const before = await lens.evaluate((el) => el.style.getPropertyValue("--lx"));
  await lens.focus({ preventScroll: true });
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(700);
  test(view, "S6 arrow key moves lens", (await lens.evaluate((el) => el.style.getPropertyValue("--lx"))) !== before);
  await shot("s6");

  const streets = await top("#streets ul");
  await go(streets - 500);
  if (view === "desktop") {
    await page.mouse.move(700, 450);
    let peak = 0;
    for (let i = 0; i < 10; i++) {
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(40);
      peak = Math.max(peak, await page.locator("#streets li").nth(1).evaluate((el) => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m42)));
    }
    await page.waitForTimeout(2600);
    const rest = await page.locator("#streets li").nth(1).evaluate((el) => Math.abs(new DOMMatrix(getComputedStyle(el).transform).m42));
    test(view, "S7 bends and settles", peak > 4 && rest < 1, `${peak.toFixed(1)} -> ${rest.toFixed(1)}`);
  }
  await go(streets - 120);
  await shot("s7");

  await go(await top("#walked"));
  const card = page.locator("#walked li").first();
  const ribbon = () => (view === "mobile" ? page.locator("#walked ul").evaluate((el) => String(el.scrollLeft)) : card.evaluate((el) => el.style.transform));
  const a = await ribbon();
  await page.locator("#walked button").last().click();
  await page.waitForTimeout(900);
  const b = await ribbon();
  test(view, "S8 button turns ribbon", a !== b);
  if (view !== "mobile") {
    const r = await page.locator("#walked [role=group]").boundingBox();
    await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
    await page.mouse.down();
    await page.mouse.move(r.x + r.width / 2 + 260, r.y + r.height / 2, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(900);
    test(view, "S8 drag spins ribbon", (await ribbon()) !== b);
  }
  await shot("s8");
  await go(await top("#drop"));
  await shot("s9");

  }

  if (view === "reduced") {
    const hidden = await page.evaluate(() => [...document.querySelectorAll("[data-word]")].filter((w) => !["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(getComputedStyle(w).transform)).length);
    test(view, "headings visible without motion", hidden === 0, hidden);
  }
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  test(view, "no sideways overflow", wide <= 0, wide);
  const small = await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.offsetParent && b.offsetHeight < 44).map((b) => b.textContent));
  test(view, "44px touch targets", view !== "mobile" || small.length === 0, small.join());
  test(view, "no console errors", errors.length === 0, errors.join(" | "));
  await context.close();
}

const jobs = Object.keys(views).flatMap((view) => ["top", "bottom"].map((part) => [view, part]));
const worker = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [view, part] = job;
    await run(view, part).catch((e) => test(view, `${part} run finished`, false, e.message));
  }
};
try {
  await Promise.all(Array.from({ length: 4 }, worker));
} finally {
  await browser.close();
}
for (const r of results) console.log(r.ok ? "pass" : "FAIL", r.view, "-", r.name, r.info);
process.exitCode = results.every((r) => r.ok) ? 0 : 1;
