"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { LAYERS, SECTIONS, SHOE_IMAGES, SPECS } from "@/lib/config";
import { gsap, registerGsap, ScrollTrigger, useCalm } from "@/lib/motion";
import { useLenis } from "@/components/ui/SmoothScroll";
import { RevealHeading } from "@/components/ui/RevealHeading";
import { SectionBody } from "@/components/ui/SectionBody";
import { SpecBox } from "@/components/ui/SpecBox";
import { FlickerText } from "@/components/ui/FlickerText";

const section = SECTIONS[2];
const headingId = `${section.id}-title`;
const parts = LAYERS.parts;
const pad = (n: number) => String(n).padStart(2, "0");
const span = LAYERS.collapseStart - LAYERS.explodeEnd;

export function S3Layers() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(-1);
  const calm = useCalm();
  const lenis = useLenis();

  useEffect(() => {
    registerGsap();
    const els = layers.current.filter((el) => el !== null);
    if (!stage.current || !root.current) return;
    const place = (i: number) => parts[i].offset * 100;

    if (calm) {
      els.forEach((el, i) => gsap.set(el, { yPercent: place(i) }));
      return () => {
        gsap.set(els, { clearProps: "transform" });
      };
    }

    const tl = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        scrub: LAYERS.scrub,
        onUpdate: ({ progress: p }) => {
          const inside = p >= LAYERS.explodeEnd && p < LAYERS.collapseStart;
          setActive(inside ? Math.min(parts.length - 1, Math.floor(((p - LAYERS.explodeEnd) / span) * parts.length)) : -1);
        },
      },
    });
    els.forEach((el, i) => tl.to(el, { yPercent: place(i), duration: LAYERS.explodeEnd, ease: "power2.inOut" }, 0));
    els.forEach((el) => tl.to(el, { yPercent: 0, duration: 1 - LAYERS.collapseStart, ease: "expo.in" }, LAYERS.collapseStart));
    trigger.current = tl.scrollTrigger ?? null;
    ScrollTrigger.sort();
    return () => {
      tl.scrollTrigger?.kill();
      tl.kill();
      trigger.current = null;
      gsap.set(els, { clearProps: "transform" });
      setActive(-1);
    };
  }, [calm]);

  const pick = useCallback(
    (i: number) => {
      const st = trigger.current;
      if (!st) {
        setActive((v) => (v === i ? -1 : i));
        return;
      }
      const p = LAYERS.explodeEnd + (span * (i + 0.5)) / parts.length;
      const y = st.start + (st.end - st.start) * p;
      if (lenis) lenis.scrollTo(y);
      else window.scrollTo({ top: y });
    },
    [lenis],
  );

  return (
    <section
      ref={root}
      id={section.id}
      data-theme={section.theme}
      aria-labelledby={headingId}
      className="relative bg-bg text-fg rich:h-[calc(var(--screens)*100svh)]"
      style={{ "--screens": LAYERS.scrollScreens } as React.CSSProperties}
    >
      <div className="isolate flex flex-col overflow-hidden md:min-h-svh px-gutter pb-10 pt-section-top md:sticky md:top-0 md:h-svh">
        <div className="flex items-baseline justify-between gap-6 border-b border-line pb-4">
          <p className="label">
            {section.code} / {section.label}
          </p>
          <p className="label hidden rich:block">
            {pad(Math.max(active, 0) + 1)} / {pad(parts.length)}
          </p>
        </div>

        <div className="relative mt-6 flex flex-1 flex-col gap-6 md:grid md:grid-cols-12 md:gap-x-6">
          <div className="relative z-10 flex flex-col gap-4 md:col-span-4 md:row-start-1">
            <RevealHeading id={headingId} headline={section.headline} accent={section.accent} className="display text-display-m md:text-count" />
            <p className="max-w-measure">
              <SectionBody section={section} />
            </p>
            <dl className="grid grid-cols-2 gap-3">
              {SPECS.map((spec) => (
                <SpecBox key={spec.label} label={spec.label} value={spec.value} />
              ))}
            </dl>
          </div>

          <div className="grid place-items-center py-explode md:col-span-8 md:col-start-5 md:row-span-2 md:row-start-1 md:py-0">
            <div ref={stage} role="img" aria-label={LAYERS.alt} className="stage-layers relative w-full" style={{ aspectRatio: LAYERS.aspect }}>
              {parts.map((part, i) => (
                <div
                  key={part.id}
                  ref={(el) => {
                    layers.current[i] = el;
                  }}
                  className="absolute inset-0 transition-opacity duration-300 will-change-transform"
                  style={{ zIndex: part.z, opacity: active < 0 || active === i ? 1 : LAYERS.dim }}
                >
                  <Image
                    src={`${LAYERS.dir}/${part.id}.webp`}
                    alt=""
                    width={SHOE_IMAGES.width}
                    height={SHOE_IMAGES.height}
                    sizes="(max-width: 1023px) 100vw, 60vw"
                    className="size-full"
                  />
                </div>
              ))}
            </div>
          </div>

          <ol
            aria-label="Layers"
            className="relative z-10 flex flex-col md:col-span-4 md:row-start-2 md:self-end"
          >
            {parts.map((part, i) => {
              const on = active === i;
              const open = on || calm;
              return (
                <li key={part.id} className="w-full border-t border-line">
                  <button
                    type="button"
                    aria-current={on ? "step" : undefined}
                    onClick={() => pick(i)}
                    className="flex min-h-11 w-full flex-col gap-1 py-3 text-left md:gap-2"
                  >
                    <span className="label flex w-full justify-between gap-4">
                      <span>
                        {pad(i + 1)} {part.name}
                      </span>
                      <span className={open ? "text-right" : "md:sr-only"}>
                        <FlickerText text={part.spec} active={on} />
                      </span>
                    </span>
                    <span className={open ? "" : "md:sr-only"}>{part.line}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
