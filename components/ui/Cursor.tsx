"use client";

import { useEffect, useRef, useState } from "react";
import { CURSOR } from "@/lib/config";
import { THEME_ATTR } from "@/lib/theme";
import { gsap, useMediaQuery, useReducedMotion } from "@/lib/motion";

export function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const fine = useMediaQuery(CURSOR.fineQuery);
  const reduced = useReducedMotion();
  const [label, setLabel] = useState("");

  useEffect(() => {
    const el = ring.current;
    if (!fine || !el) return;
    const duration = reduced ? 0 : CURSOR.followSeconds;
    const toX = gsap.quickTo(el, "x", { duration, ease: CURSOR.ease });
    const toY = gsap.quickTo(el, "y", { duration, ease: CURSOR.ease });
    document.documentElement.toggleAttribute("data-cursor-on", true);

    const last = { x: -1, y: -1, raf: 0 };
    const read = (target: Element | null) => {
      const hit = target?.closest(CURSOR.targets);
      el.toggleAttribute("data-hover", Boolean(hit));
      setLabel(hit?.getAttribute("data-cursor") ?? "");
      const themed = target?.closest(`[${THEME_ATTR}]`);
      el.setAttribute(THEME_ATTR, themed?.getAttribute(THEME_ATTR) ?? "dust");
    };
    const onScroll = () => {
      if (last.raf || last.x < 0) return;
      last.raf = requestAnimationFrame(() => {
        last.raf = 0;
        read(document.elementFromPoint(last.x, last.y));
      });
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      toX(e.clientX);
      toY(e.clientY);
      el.toggleAttribute("data-visible", true);
      last.x = e.clientX;
      last.y = e.clientY;
      read(e.target instanceof Element ? e.target : null);
    };
    const onLeave = () => el.toggleAttribute("data-visible", false);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(last.raf);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      document.documentElement.toggleAttribute("data-cursor-on", false);
    };
  }, [fine, reduced]);

  if (!fine) return null;

  return (
    <div
      ref={ring}
      aria-hidden="true"
      data-theme="dust"
      className="cursor-ring pointer-events-none fixed left-0 top-0 z-[80] opacity-0 data-[visible]:opacity-100"
    >
      <div className="cursor-dot grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-fg text-fg">
        <span className="label cursor-label">{label}</span>
      </div>
    </div>
  );
}
