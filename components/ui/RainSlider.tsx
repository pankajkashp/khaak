"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { RAIN_TEST, THREE_CONFIG } from "@/lib/config";
import { Ripples } from "@/lib/ripples";
import { useReducedMotion } from "@/lib/motion";

const cfg = RAIN_TEST;
const clamp = (v: number) => Math.min(cfg.max, Math.max(cfg.min, v));

export function RainSlider() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ripples = useRef<Ripples | null>(null);
  const last = useRef({ x: 0, y: 0 });
  const dragging = useRef(false);
  const timers = useRef<number[]>([]);
  const [value, setValue] = useState<number>(cfg.start);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = canvas.current;
    if (!el || reduced) return;
    const color = getComputedStyle(el).getPropertyValue("--color-dust").trim();
    const made = new Ripples(el, color, Math.min(window.devicePixelRatio, THREE_CONFIG.dpr[1]));
    ripples.current = made;
    const observer = new ResizeObserver(() => made.resize());
    observer.observe(el);
    const pending = timers.current;
    return () => {
      observer.disconnect();
      pending.forEach((t) => window.clearTimeout(t));
      made.destroy();
      ripples.current = null;
    };
  }, [reduced]);

  const drop = (x: number, y: number) => {
    const { waterline } = cfg;
    ripples.current?.add(x, y > waterline ? y : waterline + y * (1 - waterline));
  };

  const move = (e: PointerEvent<HTMLDivElement>, force = false) => {
    const r = stage.current?.getBoundingClientRect();
    if (!r) return;
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    if (dragging.current) setValue(clamp(x * cfg.max));
    if (force || Math.hypot(e.clientX - last.current.x, e.clientY - last.current.y) > cfg.ripple.spacingPx) {
      last.current = { x: e.clientX, y: e.clientY };
      drop(x, y);
    }
  };

  const pour = () => {
    const { pour: count, pourGapMs } = cfg.ripple;
    timers.current.length = 0;
    for (let i = 0; i < count; i++) {
      timers.current.push(window.setTimeout(() => drop(Math.random(), cfg.waterline + Math.random() * (1 - cfg.waterline)), i * pourGapMs));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={stage}
        data-cursor={cfg.cursorLabel}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          move(e, true);
        }}
        onPointerMove={(e) => move(e)}
        onPointerUp={() => {
          dragging.current = false;
        }}
        onPointerCancel={() => {
          dragging.current = false;
        }}
        className="relative -mx-gutter aspect-[4/3] max-h-scene touch-pan-y select-none overflow-hidden md:mx-0 md:aspect-[16/9] md:max-h-none"
        style={{ "--split": `${value}%` } as React.CSSProperties}
      >
        <Image src={cfg.after.src} alt={cfg.after.alt} fill sizes="100vw" draggable={false} className="object-cover" />
        <div className="absolute inset-0 [clip-path:inset(0_calc(100%-var(--split))_0_0)]">
          <Image src={cfg.before.src} alt={cfg.before.alt} fill sizes="100vw" draggable={false} className="object-cover" />
        </div>
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
        <span data-theme="kaajal" className="label pointer-events-none absolute left-4 top-4 bg-bg px-3 py-2 text-fg">
          {cfg.before.label}
        </span>
        <span data-theme="haldi" className="label pointer-events-none absolute right-4 top-4 bg-bg px-3 py-2 text-fg">
          {cfg.after.label}
        </span>
        <input
          type="range"
          min={cfg.min}
          max={cfg.max}
          step={cfg.step}
          value={Math.round(value / cfg.step) * cfg.step}
          onChange={(e) => setValue(Number(e.target.value))}
          aria-label={cfg.sliderLabel}
          aria-valuetext={`${Math.round(value)}% ${cfg.before.label}, ${Math.round(cfg.max - value)}% ${cfg.after.label}`}
          className="peer sr-only"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[var(--split)] w-0.5 -translate-x-1/2 bg-fg outline-offset-4 peer-focus-visible:outline-2 peer-focus-visible:outline-current"
        >
          <span className="label absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center border border-fg bg-bg text-fg">
            &lt; &gt;
          </span>
        </div>
      </div>
      {!reduced && (
        <button type="button" onClick={pour} className="label min-h-11 self-start border border-line px-4">
          {cfg.pourLabel}
        </button>
      )}
    </div>
  );
}
