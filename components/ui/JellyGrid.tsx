"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { STREETS } from "@/lib/config";
import { gsap, registerGsap, ScrollTrigger, useCalm } from "@/lib/motion";

export function JellyGrid() {
  const grid = useRef<HTMLUListElement>(null);
  const calm = useCalm();

  useEffect(() => {
    const el = grid.current;
    if (!el || calm) return;
    registerGsap();
    const tiles = Array.from(el.children) as HTMLElement[];
    const { bend, drift } = STREETS;
    const clamp = gsap.utils.clamp(-STREETS.maxVelocity, STREETS.maxVelocity);
    let centers: number[] = [];
    const measure = () => {
      const half = el.clientWidth / 2;
      centers = tiles.map((t) => (t.offsetLeft + t.offsetWidth / 2 - half) / half);
    };
    const glide = (progress: number) =>
      tiles.forEach((tile, i) => (tile.style.translate = `0 ${(0.5 - progress) * drift[i % drift.length] * window.innerHeight}px`));
    const state = { v: 0 };
    const paint = () => {
      tiles.forEach((tile, i) => {
        const x = centers[i];
        const y = -state.v * bend * (1 - x * x);
        const skew = state.v * STREETS.skew * x;
        tile.style.transform = `translate3d(0, ${y}px, 0) skewY(${skew}deg)`;
      });
    };
    const settle = gsap.quickTo(state, "v", { duration: STREETS.settleSeconds, ease: STREETS.ease, onUpdate: paint });
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        settle(clamp(self.getVelocity()));
        glide(self.progress);
      },
      onToggle: (self) => !self.isActive && settle(0),
    });
    const onEnd = () => settle(0);
    ScrollTrigger.addEventListener("scrollEnd", onEnd);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    return () => {
      st.kill();
      ScrollTrigger.removeEventListener("scrollEnd", onEnd);
      observer.disconnect();
      gsap.killTweensOf(state);
      tiles.forEach((t) => {
        t.style.transform = "";
        t.style.translate = "";
      });
    };
  }, [calm]);

  return (
    <ul ref={grid} className="relative grid grid-cols-4 gap-6">
      {STREETS.shots.map((shot, i) => (
        <li key={shot.id} className={`will-change-transform ${i % 2 ? "mt-20" : ""}`}>
          <figure>
            <Image
              src={`${STREETS.dir}/${shot.id}.webp`}
              alt={shot.alt}
              width={STREETS.width}
              height={STREETS.height}
              sizes="25vw"
              className="h-auto w-full"
            />
            <figcaption className="label mt-3 flex justify-between gap-4">
              <span>{shot.city}</span>
              <span>{shot.note}</span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
