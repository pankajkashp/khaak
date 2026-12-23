"use client";

import { useRef } from "react";
import { REVEAL } from "@/lib/config";
import { gsap, registerGsap, useGSAP, useReducedMotion } from "@/lib/motion";

type Props = {
  as?: "h1" | "h2";
  id: string;
  headline: string;
  accent: string;
  className?: string;
};

export function RevealHeading({ as = "h2", id, headline, accent, className = "" }: Props) {
  const Tag = as;
  const root = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();

  registerGsap();

  useGSAP(
    () => {
      if (reduced || !root.current) return;
      gsap.from(root.current.querySelectorAll("[data-word]"), {
        yPercent: REVEAL.fromYPercent,
        duration: REVEAL.seconds,
        ease: REVEAL.ease,
        stagger: REVEAL.stagger,
        scrollTrigger: { trigger: root.current, start: REVEAL.start, once: true },
      });
    },
    { scope: root, dependencies: [reduced], revertOnUpdate: true },
  );

  const words = (text: string) =>
    text.split(" ").map((word, i) => (
      <span key={`${word}-${i}`} className="reveal-mask">
        <span data-word className="inline-block">
          {word}
        </span>
      </span>
    ));

  return (
    <Tag ref={root} id={id} className={className} aria-label={`${headline} ${accent}`}>
      <span aria-hidden="true" className="reveal-words">
        {words(headline)}
      </span>
      <span aria-hidden="true" className="accent reveal-words">
        {words(accent)}
      </span>
    </Tag>
  );
}
