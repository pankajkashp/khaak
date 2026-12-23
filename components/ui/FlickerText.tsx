"use client";

import { useEffect, useRef } from "react";
import { LAYERS } from "@/lib/config";
import { useReducedMotion } from "@/lib/motion";

export function FlickerText({ text, active }: { text: string; active: boolean }) {
  const el = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = el.current;
    if (!node || !active || reduced) return;
    const { charMs, glyphs } = LAYERS.flicker;
    let shown = 0;
    const timer = window.setInterval(() => {
      shown += 1;
      const noise = shown < text.length ? glyphs[shown % glyphs.length] : "";
      node.textContent = text.slice(0, shown) + noise;
      if (shown >= text.length) window.clearInterval(timer);
    }, charMs);
    return () => {
      window.clearInterval(timer);
      node.textContent = text;
    };
  }, [text, active, reduced]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span ref={el} aria-hidden="true">
        {text}
      </span>
    </>
  );
}
