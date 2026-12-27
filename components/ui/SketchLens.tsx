"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { BREAKPOINTS, SHOE_IMAGES, SKETCH } from "@/lib/config";
import { gsap, useMediaQuery, useReducedMotion } from "@/lib/motion";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function SketchLens() {
  const stage = useRef<HTMLDivElement>(null);
  const pos = useRef<{ x: number; y: number }>({ ...SKETCH.start });
  const follow = useRef<{ x: gsap.QuickToFunc; y: gsap.QuickToFunc } | null>(null);
  const [all, setAll] = useState(false);
  const reduced = useReducedMotion();
  const mobile = useMediaQuery(BREAKPOINTS.mobileQuery);
  const radius = mobile ? SKETCH.lens.mobile : SKETCH.lens.desktop;

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const state = { ...pos.current };
    const paint = () => {
      el.style.setProperty("--lx", `${state.x * 100}%`);
      el.style.setProperty("--ly", `${state.y * 100}%`);
    };
    const vars = { duration: reduced ? 0 : SKETCH.followSeconds, ease: SKETCH.ease, onUpdate: paint };
    follow.current = { x: gsap.quickTo(state, "x", vars), y: gsap.quickTo(state, "y", vars) };
    paint();
    return () => {
      gsap.killTweensOf(state);
      follow.current = null;
    };
  }, [reduced]);

  const go = (x: number, y: number) => {
    pos.current = { x: clamp01(x), y: clamp01(y) };
    follow.current?.x(pos.current.x);
    follow.current?.y(pos.current.y);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    go((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!step) return;
    e.preventDefault();
    go(pos.current.x + step[0] * SKETCH.keyStep, pos.current.y + step[1] * SKETCH.keyStep);
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        ref={stage}
        role="group"
        tabIndex={0}
        aria-label={`${SKETCH.alt} ${SKETCH.hint}`}
        data-cursor={SKETCH.cursorLabel}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onKeyDown={onKey}
        className="relative w-full touch-pan-y select-none"
        style={{ aspectRatio: `${SHOE_IMAGES.width} / ${SHOE_IMAGES.height}`, "--lens": `${radius}px` } as React.CSSProperties}
      >
        <svg aria-hidden="true" viewBox="0 0 1600 793" className="absolute inset-0 size-full overflow-visible stroke-current opacity-40" fill="none">
          <path d="M-20 757H1620M-20 617H1620M40 -10V800M1530 -10V800M850 -10V800M-20 640L1010 20M560 800L1100 -10" strokeDasharray="14 10" />
          <circle cx="905" cy="470" r="172" />
          <circle cx="1390" cy="410" r="212" />
          <path d="M40 785H1530M40 773V797M1530 773V797" />
        </svg>
        <Image src={SKETCH.src} alt="" fill sizes="(max-width: 1023px) 100vw, 90vw" draggable={false} className="object-contain" />
        <div className={`absolute inset-0 bg-bg ${all ? "" : "lens-mask"}`}>
          <Image src={SKETCH.render} alt="" fill sizes="(max-width: 1023px) 100vw, 90vw" draggable={false} className="object-contain" />
        </div>
        {!all && <div aria-hidden="true" className="lens-ring pointer-events-none absolute rounded-full border border-fg" />}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="label hidden md:block">{SKETCH.hint}</p>
        <button type="button" aria-pressed={all} onClick={() => setAll((v) => !v)} className="label min-h-11 border border-line px-4">
          {all ? SKETCH.hide : SKETCH.reveal}
        </button>
      </div>
    </div>
  );
}
