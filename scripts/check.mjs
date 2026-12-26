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
  if (view === "desktop") {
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
      await page.locator("#layers ol button").nth(2).tap();
      await page.waitForTimeout(400);
      test(view, "S3 tap selects a layer", (await page.locator("#layers [aria-current=step]").innerText()).toUpperCase().includes("INSOLE"));
    }
    await shot("s3");
  }

  await go(await top("#colorways"));
  await shot("s4");
  if (view === "desktop") {
    await page.locator("#colorways [role=radio]").nth(2).click();
    await page.waitForTimeout(2600);
    test(view, "S4 theme changes", (await page.locator("#colorways").getAttribute("data-theme")) === "baarish");
  } else if (view === "mobile") {
    await page.locator("#colorways [role=radio]").nth(1).click();
    await page.waitForTimeout(2200);
    test(view, "S4 tap changes the colour", (await page.locator("#colorways").getAttribute("data-theme")) === "mitti");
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

  const walk = page.locator("#city-walk");
  if (view !== "desktop") {
    test(view, "S7 all four cities shown", (await walk.locator("article").evaluateAll((els) => els.filter((el) => getComputedStyle(el).visibility === "visible" && el.offsetHeight > 300).length)) === 4);
    await go(await top("#city-walk"));
    await shot("s7-walk");
  } else {
    const foot = () => walk.locator("article").first().locator('[data-foot="near"] [data-part="foot"]').last().evaluate((el) => el.style.transform);
    await pinned("#city-walk", 0.02);
    const first = await foot();
    await shot("s7-walk");
    await pinned("#city-walk", 0.19);
    test(view, "S7 shoe steps with scroll", (await foot()) !== first);
    const seen = await walk.locator("article").evaluateAll((els) => els.filter((el) => el.style.visibility === "visible").length);
    test(view, "S7 two cities share the wipe", seen === 2, seen);
    test(view, "S7 nav is clear over the walk", !(await page.locator("header").evaluate((el) => el.hasAttribute("data-solid"))));
    await shot("s7-wipe");
    await walk.locator("button").last().focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(2600);
    test(view, "S7 keyboard jumps to Kolkata", (await walk.locator("[aria-current]").innerText()).toUpperCase() === "KOLKATA");
    await shot("s7-last");
  }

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
  if (view === "mobile") {
    const whole = await page.locator("#walked li").evaluateAll((els) => els.filter((el) => el.offsetWidth).map((el) => el.getBoundingClientRect()).filter((r) => r.left >= 0 && r.right <= innerWidth).length);
    test(view, "S8 six photos, none cut", whole === 6, whole);
  } else {
  const card = page.locator("#walked li").first();
  const ribbon = () => card.evaluate((el) => el.style.transform);
  const a = await ribbon();
  await page.locator("#walked button").last().click();
  await page.waitForTimeout(900);
  const b = await ribbon();
  test(view, "S8 button turns ribbon", a !== b);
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
  await go(1e7);
  test(view, "footer credit", (await page.locator(".credit").innerText()).replace(/\s+/g, " ").toUpperCase().includes("DEVELOPED BY PANKAJ") && (await page.locator(".credit svg").count()) === 1);
  await shot("s9-credit");

  }

  if (view === "mobile") {
    const heavy = await page.evaluate(() => performance.getEntriesByType("resource").filter((r) => r.name.includes("/frames/")).length);
    test(view, "no 3D canvas or film frames", heavy <= 1 && (await page.locator(".fixed canvas").count()) === 0, heavy);
  }
  if (view !== "desktop") {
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
const sizes = [[320, 568], [360, 740], [430, 932], [768, 1024], [844, 390], [1024, 690]];
async function fit([width, height]) {
  const view = `${width}x${height}`;
  const touch = width < 1024;
  const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "load" });
  await page.locator(".preloader").waitFor({ state: "detached", timeout: 15000 });
  const found = await page.evaluate(() => {
    const wide = document.documentElement.clientWidth;
    const words = [...document.querySelectorAll("h1 [data-word], h2 [data-word]")];
    const cut = words.filter((w) => {
      const box = w.closest("h1, h2").getBoundingClientRect();
      return w.offsetWidth > w.parentElement.clientWidth + 1 || w.parentElement.getBoundingClientRect().right > Math.min(wide, box.right) + 1;
    });
    const units = [...document.querySelectorAll("[role=timer] dl > div")].map((d) => d.querySelector("dd"));
    const row = document.querySelector("[role=timer] dl").getBoundingClientRect();
    const small = [...document.querySelectorAll("a, button")].filter((b) => b.offsetHeight && b.offsetHeight < 44 && !b.closest(".sr-only"));
    return {
      spill: document.documentElement.scrollWidth - wide,
      cut: cut.map((w) => w.textContent).join(" "),
      timer: units.every((u) => {
        const range = document.createRange();
        range.selectNodeContents(u);
        return range.getBoundingClientRect().right <= row.right + 1;
      }),
      small: small.map((b) => b.textContent.trim()).join(", "),
    };
  });
  test(view, "no sideways scroll", found.spill <= 0, found.spill);
  test(view, "headings are not cut", !found.cut, found.cut);
  test(view, "countdown fits its column", found.timer);
  test(view, "tap targets are 44px", !found.small, found.small);
  if (touch) {
    await page.locator("header button").tap();
    test(view, "menu opens", (await page.locator("header [aria-expanded]").getAttribute("aria-expanded")) === "true");
  }
  await context.close();
}

jobs.push(...sizes.map((size) => [size, "fit"]));

const worker = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [view, part] = job;
    const task = part === "fit" ? fit(view) : run(view, part);
    await task.catch((e) => test(view, `${part} run finished`, false, e.message));
  }
};
try {
  await Promise.all(Array.from({ length: 4 }, worker));
} finally {
  await browser.close();
}
for (const r of results) console.log(r.ok ? "pass" : "FAIL", r.view, "-", r.name, r.info);
process.exitCode = results.every((r) => r.ok) ? 0 : 1;
