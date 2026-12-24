"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BREAKPOINTS, PARTICLES } from "@/lib/config";
import { useCalm, useMediaQuery } from "@/lib/motion";
import type { Palette } from "./HeroScene";

const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export function HeroStage({ className = "" }: { className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [palette, setPalette] = useState<Palette | null>(null);
  const [aspect, setAspect] = useState(0);
  const calm = useCalm();
  const mobile = useMediaQuery(BREAKPOINTS.mobileQuery);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const styles = getComputedStyle(el);
    setPalette({
      color: styles.getPropertyValue("--theme-fg").trim(),
      accent: styles.getPropertyValue("--color-haldi").trim(),
    });
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (height > 0) setAspect(width / height);
    });
    io.observe(el);
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const { still } = PARTICLES;

  return (
    <div ref={track} data-cursor={PARTICLES.cursorLabel} className={`relative ${className}`}>
      {!calm && palette && aspect > 0 && <HeroScene mobile={mobile} palette={palette} track={track} active={active} aspect={aspect} />}
      <Image src={still.src} alt={PARTICLES.imageAlt} width={still.width} height={still.height} unoptimized className="mx-auto h-auto w-full max-w-lens rich:hidden md:max-w-none md:absolute md:inset-0 md:size-full md:object-contain" />
      <p className="sr-only hidden rich:block">A sneaker made of dust points. Move the cursor or press Blow the dust to scatter it.</p>
    </div>
  );
}
