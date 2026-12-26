"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { BREAKPOINTS, SECTIONS, STOREFRONT, THREE_CONFIG } from "@/lib/config";
import { FramePlayer, frameUrl, STORE_FRAMES } from "@/lib/frames";
import { Rain } from "@/lib/rain";
import { gsap, registerGsap, ScrollTrigger, useCalm, useMediaQuery } from "@/lib/motion";
import { SectionBody } from "@/components/ui/SectionBody";
import { RevealHeading } from "@/components/ui/RevealHeading";

const section = SECTIONS[0];
const headingId = `${section.id}-title`;

export function S1Storefront() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const drizzle = useRef<HTMLCanvasElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const calm = useCalm();
  const mobile = useMediaQuery(BREAKPOINTS.mobileQuery);
  const portrait = useMediaQuery(BREAKPOINTS.uprightQuery);

  useEffect(() => {
    const el = canvas.current;
    const wet = drizzle.current;
    if (!el || !wet || !root.current) return;
    const dpr = Math.min(window.devicePixelRatio, THREE_CONFIG.dpr[1]);
    const rain = new Rain(wet, dpr, mobile ? STOREFRONT.rain.mobileShare : 1);
    rain.resize();
    if (calm) {
      const still = new ResizeObserver(() => rain.resize());
      still.observe(wet);
      return () => still.disconnect();
    }
    registerGsap();
    const faded = [copy.current, hint.current, veil.current];
    const player = new FramePlayer(portrait ? STORE_FRAMES.mobile : STORE_FRAMES.desktop, el, dpr);
    player.resize();
    const state = { p: 0 };
    const tl = gsap.timeline({
      scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true },
      defaults: { ease: "none" },
    });
    tl.to(state, { p: 1, duration: STOREFRONT.fadeFrom, onUpdate: () => {
        player.seek(state.p);
        rain.progress(state.p);
      } }, 0)
      .to(hint.current, { autoAlpha: 0, duration: STOREFRONT.hintOut }, 0)
      .to(copy.current, { autoAlpha: 0, yPercent: -20, duration: STOREFRONT.copyOut }, 0)
      .to(veil.current, { autoAlpha: 1, duration: 1 - STOREFRONT.fadeFrom }, STOREFRONT.fadeFrom);
    ScrollTrigger.sort();

    const start = () => player.load(STOREFRONT.coarseStep, STOREFRONT.parallel);
    const ready = window.setTimeout(() => {
      if (document.readyState === "complete") start();
      else window.addEventListener("load", start, { once: true });
    });
    const observer = new ResizeObserver(() => {
      player.resize();
      rain.resize();
    });
    observer.observe(el);
    const sight = new IntersectionObserver(([entry]) => rain.show(entry.isIntersecting));
    sight.observe(root.current);
    return () => {
      window.clearTimeout(ready);
      window.removeEventListener("load", start);
      observer.disconnect();
      sight.disconnect();
      rain.destroy();
      tl.scrollTrigger?.kill();
      tl.kill();
      gsap.set(faded, { clearProps: "all" });
      player.destroy();
    };
  }, [calm, mobile, portrait]);

  return (
    <section
      ref={root}
      id={section.id}
      data-theme={section.theme}
      aria-labelledby={headingId}
      className="relative bg-bg text-fg rich:h-[calc(var(--screens)*100svh)]"
      style={{ "--screens": STOREFRONT.scrollScreens + 1 } as React.CSSProperties}
    >
      <div className="relative isolate flex h-svh rich:sticky rich:top-0 flex-col justify-end overflow-hidden px-gutter pb-10 pt-section-top md:pb-14">
        <div className="absolute inset-0 -z-20">
          <picture>
            <source media={BREAKPOINTS.uprightQuery} srcSet={frameUrl(STORE_FRAMES.mobile, 0)} />
            <Image
              src={frameUrl(STORE_FRAMES.desktop, 0)}
              alt={STOREFRONT.alt}
              width={STORE_FRAMES.desktop.width}
              height={STORE_FRAMES.desktop.height}
              unoptimized
              loading="eager"
              fetchPriority="high"
              className="size-full object-cover"
            />
          </picture>
          <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
          <canvas ref={drizzle} aria-hidden="true" data-rain className="absolute inset-0 size-full text-dust" />
          <div aria-hidden="true" className="scrim-top absolute inset-x-0 top-0 h-40" />
        </div>

        <div ref={copy} className="relative flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div aria-hidden="true" className="scrim pointer-events-none absolute -inset-x-gutter -bottom-14 -top-40 -z-10" />
          <RevealHeading id={headingId} headline={section.headline} accent={section.accent} className="display text-display-m md:text-display-lg" />
          <div className="flex flex-col gap-4 md:max-w-measure">
            <p>
              <SectionBody section={section} />
            </p>
            <p ref={hint} className="label hidden rich:block">
              {STOREFRONT.hint}
            </p>
          </div>
        </div>

        <div ref={veil} aria-hidden="true" data-theme="dust" className="invisible absolute inset-0 bg-bg opacity-0" />
      </div>
    </section>
  );
}
