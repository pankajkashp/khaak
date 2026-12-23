"use client";

import { useEffect, useRef } from "react";
import { BREAKPOINTS, FALLING, FOOTER_WORDS, REVEAL } from "@/lib/config";
import { gsap, registerGsap, useGSAP, useMediaQuery, useReducedMotion } from "@/lib/motion";
import type { WordPhysics } from "@/lib/wordPhysics";

const words = FOOTER_WORDS.flatMap((phrase) => phrase.split(" "));

export function FallingWords() {
  const box = useRef<HTMLDivElement>(null);
  const shake = useRef<() => void>(() => {});
  const reduced = useReducedMotion();
  const mobile = useMediaQuery(BREAKPOINTS.mobileQuery);
  const physical = !mobile && !reduced;

  registerGsap();

  useGSAP(
    () => {
      if (!mobile || reduced || !box.current) return;
      gsap.from(box.current.querySelectorAll("[data-word]"), {
        yPercent: REVEAL.fromYPercent,
        duration: REVEAL.seconds,
        ease: REVEAL.ease,
        stagger: REVEAL.stagger,
        scrollTrigger: { trigger: box.current, start: REVEAL.start, once: true },
      });
    },
    { scope: box, dependencies: [mobile, reduced], revertOnUpdate: true },
  );

  useEffect(() => {
    const el = box.current;
    if (!physical || !el) return;
    const els = Array.from(el.querySelectorAll<HTMLElement>("[data-word]"));
    let physics: WordPhysics | null = null;
    let running = false;
    let seen = false;
    let cancelled = false;
    let width = el.clientWidth;
    let timer = 0;
    let last: { x: number; y: number } | null = null;

    const tick = (_t: number, delta: number) => {
      if (physics?.step(delta)) stop();
    };
    const start = () => {
      if (running || !physics || !seen) return;
      running = true;
      gsap.ticker.add(tick);
    };
    const stop = () => {
      if (!running) return;
      running = false;
      gsap.ticker.remove(tick);
    };
    const build = async () => {
      const [lib, { WordPhysics }] = await Promise.all([import("matter-js"), import("@/lib/wordPhysics")]);
      if (cancelled) return;
      stop();
      physics?.destroy();
      el.setAttribute("data-physics", "");
      physics = new WordPhysics(lib, el, els);
      start();
    };

    const near = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !physics) build();
      },
      { rootMargin: FALLING.nearMargin },
    );
    const view = new IntersectionObserver(
      ([e]) => {
        seen = e.isIntersecting;
        if (seen) start();
        else stop();
      },
      { threshold: FALLING.startThreshold },
    );
    const resize = new ResizeObserver(() => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => physics && build(), FALLING.resizeMs);
    });

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const prev = last;
      last = { x, y };
      if (!prev || !physics || !seen) return;
      if (physics.push(x, y, x - prev.x, y - prev.y)) start();
    };
    const onLeave = () => {
      last = null;
    };

    shake.current = () => {
      physics?.shake();
      start();
    };

    near.observe(el);
    view.observe(el);
    resize.observe(el);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelled = true;
      stop();
      near.disconnect();
      view.disconnect();
      resize.disconnect();
      window.clearTimeout(timer);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.removeAttribute("data-physics");
      physics?.destroy();
      shake.current = () => {};
    };
  }, [physical]);

  return (
    <div className="flex flex-col gap-4">
      <p className="sr-only">{FOOTER_WORDS.join(" ")}</p>
      <div
        ref={box}
        aria-hidden="true"
        data-cursor={physical ? FALLING.label : undefined}
        className="group/fall relative flex flex-col overflow-hidden md:h-fall md:flex-row md:flex-wrap md:content-end md:gap-x-6 data-[physics]:touch-pan-y"
      >
        {words.map((word, i) => (
          <span key={`${word}-${i}`} className="reveal-mask md:overflow-visible group-data-[physics]/fall:absolute group-data-[physics]/fall:left-0 group-data-[physics]/fall:top-0">
            <span data-word className="display inline-block whitespace-nowrap text-display-lg will-change-transform select-none">
              {word}
            </span>
          </span>
        ))}
      </div>
      {physical && (
        <button
          type="button"
          data-cursor={FALLING.label}
          onClick={() => shake.current()}
          className="label min-h-11 self-start border border-line px-4"
        >
          {FALLING.shakeLabel}
        </button>
      )}
    </div>
  );
}
