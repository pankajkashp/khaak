"use client";

import { useRef, useState } from "react";
import { BREAKPOINTS, PRELOADER, PRODUCT, SITE, THREE_CONFIG } from "@/lib/config";
import { gsap, registerGsap, useGSAP, useReducedMotion } from "@/lib/motion";
import { useLenis } from "@/components/ui/SmoothScroll";

const pad = (n: number) => String(Math.round(n)).padStart(PRELOADER.digits, "0");
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

type Dust = {
  sx: Float32Array;
  sy: Float32Array;
  tx: Float32Array;
  ty: Float32Array;
  delay: Float32Array;
  gust: Float32Array;
  count: number;
};

function sampleWord(word: string, family: string, width: number, height: number, mobile: boolean): Dust {
  const cfg = PRELOADER.dust;
  const off = document.createElement("canvas");
  const ctx = off.getContext("2d", { willReadFrequently: true });
  const count = mobile ? cfg.mobile : cfg.desktop;
  const empty = { sx: new Float32Array(0), sy: new Float32Array(0), tx: new Float32Array(0), ty: new Float32Array(0), delay: new Float32Array(0), gust: new Float32Array(0), count: 0 };
  if (!ctx) return empty;
  const target = width * (mobile ? cfg.wordWidth.mobile : cfg.wordWidth.desktop);
  const probe = cfg.probePx;
  ctx.font = `800 ${probe}px ${family}`;
  const size = (probe * target) / ctx.measureText(word).width;
  off.width = Math.ceil(target);
  off.height = Math.ceil(size * cfg.lineHeight);
  ctx.font = `800 ${size}px ${family}`;
  ctx.textBaseline = "middle";
  ctx.fillText(word, 0, off.height / 2);
  const data = ctx.getImageData(0, 0, off.width, off.height).data;
  const pts: number[] = [];
  for (let y = 0; y < off.height; y += cfg.sampleStep) {
    for (let x = 0; x < off.width; x += cfg.sampleStep) {
      if (data[(y * off.width + x) * 4 + 3] > cfg.alphaThreshold) pts.push(x, y);
    }
  }
  const total = pts.length / 2;
  if (total === 0) return empty;
  const ox = (width - off.width) / 2;
  const oy = (height - off.height) / 2;
  const d: Dust = {
    sx: new Float32Array(count),
    sy: new Float32Array(count),
    tx: new Float32Array(count),
    ty: new Float32Array(count),
    delay: new Float32Array(count),
    gust: new Float32Array(count),
    count,
  };
  for (let i = 0; i < count; i++) {
    const k = Math.floor(Math.random() * total) * 2;
    d.tx[i] = ox + pts[k] + (Math.random() - 0.5) * cfg.sampleStep;
    d.ty[i] = oy + pts[k + 1] + (Math.random() - 0.5) * cfg.sampleStep;
    d.sx[i] = width * (0.5 + (Math.random() - 0.5) * (1 + cfg.scatter));
    d.sy[i] = height * (0.5 + (Math.random() - 0.5) * (1 + cfg.scatter));
    d.delay[i] = Math.random() * cfg.maxDelay;
    d.gust[i] = 1 + (Math.random() - 0.5) * 2 * cfg.wind.turbulence;
  }
  return d;
}

export function S0Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);
  const reduced = useReducedMotion();
  const lenis = useLenis();

  registerGsap();

  useGSAP(
    () => {
      if (done) return;
      if (reduced) {
        setDone(true);
        return;
      }
      const el = canvas.current;
      const ctx = el?.getContext("2d");
      if (!el || !ctx || !root.current) return;
      lenis?.stop();

      const dpr = Math.min(window.devicePixelRatio, THREE_CONFIG.dpr[1]);
      const w = window.innerWidth;
      const h = window.innerHeight;
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const styles = getComputedStyle(root.current);
      const color = styles.getPropertyValue("--theme-fg").trim();
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-panchang").trim();
      const mobile = window.matchMedia(BREAKPOINTS.mobileQuery).matches;
      const cfg = PRELOADER.dust;
      const state = { gather: 0, exit: 0, value: PRELOADER.from };
      let dust: Dust | null = null;
      let cancelled = false;

      const draw = () => {
        if (!dust) return;
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = color;
        ctx.globalAlpha = 1 - state.exit;
        const span = 1 - cfg.maxDelay;
        const blow = state.exit * state.exit;
        for (let i = 0; i < dust.count; i++) {
          const e = easeOut(clamp01((state.gather - dust.delay[i]) / span));
          const g = blow * dust.gust[i];
          const x = dust.sx[i] + (dust.tx[i] - dust.sx[i]) * e + g * cfg.wind.x * w;
          const y = dust.sy[i] + (dust.ty[i] - dust.sy[i]) * e + g * cfg.wind.y * h * dust.gust[i];
          ctx.fillRect(x, y, cfg.particleSize, cfg.particleSize);
        }
      };

      const tl = gsap.timeline({
        paused: true,
        onUpdate: draw,
        onComplete: () => {
          lenis?.start();
          setDone(true);
        },
      });
      tl.to(state, {
        gather: 1,
        value: PRELOADER.to,
        duration: PRELOADER.countSeconds,
        ease: "none",
        onUpdate: () => {
          if (counter.current) counter.current.textContent = pad(state.value);
        },
      });
      tl.to(state, { exit: 1, duration: PRELOADER.exitSeconds, ease: "power2.in" });
      tl.to(root.current, { clipPath: "inset(0% 0% 100% 0%)", duration: PRELOADER.exitSeconds, ease: PRELOADER.exitEase }, `<+=${cfg.exitOverlap}`);

      document.fonts.load(`800 ${cfg.probePx}px ${family}`).finally(() => {
        if (cancelled) return;
        dust = sampleWord(SITE.name, family, w, h, mobile);
        tl.play();
      });

      return () => {
        cancelled = true;
      };
    },
    { scope: root, dependencies: [reduced, lenis, done] },
  );

  if (done) return null;

  return (
    <div
      ref={root}
      aria-hidden="true"
      data-theme="dust"
      className="preloader fixed inset-0 z-[60] flex flex-col justify-between bg-bg px-gutter py-8 text-fg [clip-path:inset(0%_0%_0%_0%)]"
    >
      <canvas ref={canvas} className="absolute inset-0 size-full" />
      <p className="label relative">{SITE.name} / {PRODUCT.promise}</p>
      <p className="label relative flex justify-between">
        <span>Gathering dust</span>
        <span ref={counter}>{pad(PRELOADER.from)}</span>
      </p>
    </div>
  );
}
