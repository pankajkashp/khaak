"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { PRODUCT, SECTIONS, SHOE_IMAGES, TAKEOVER } from "@/lib/config";
import { COLORWAYS, THEME_ATTR } from "@/lib/theme";
import { gsap, registerGsap, ScrollTrigger, useCalm, useReducedMotion } from "@/lib/motion";
import { useLenis } from "@/components/ui/SmoothScroll";
import { RevealHeading } from "@/components/ui/RevealHeading";

const section = SECTIONS[3];
const headingId = `${section.id}-title`;
const last = COLORWAYS.length - 1;
const src = (id: string) => `${SHOE_IMAGES.dir}/${id}.${SHOE_IMAGES.ext}`;
const pad = (n: number) => String(n).padStart(2, "0");

export function S4Colorways() {
  const root = useRef<HTMLElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const sweep = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const shoes = useRef<(HTMLDivElement | null)[]>([]);
  const dots = useRef<(HTMLButtonElement | null)[]>([]);
  const current = useRef(0);
  const trigger = useRef<ScrollTrigger | null>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const calm = useCalm();
  const lenis = useLenis();

  const announce = useCallback((theme: string) => {
    window.dispatchEvent(new CustomEvent(TAKEOVER.themeEvent, { detail: theme }));
  }, []);

  const goTo = useCallback(
    (next: number) => {
      const prev = current.current;
      if (next === prev || !root.current || !base.current || !sweep.current || !stage.current) return;
      current.current = next;
      const theme = COLORWAYS[next].id;
      const out = shoes.current[prev];
      const inc = shoes.current[next];
      tl.current?.progress(1).kill();

      if (reduced) {
        root.current.setAttribute(THEME_ATTR, theme);
        base.current.setAttribute(THEME_ATTR, theme);
        gsap.set(out, { autoAlpha: 0 });
        gsap.set(inc, { autoAlpha: 1, rotationY: 0, scale: 1 });
        setIndex(next);
        announce(theme);
        return;
      }

      const r = root.current.getBoundingClientRect();
      const s = stage.current.getBoundingClientRect();
      const cx = s.left + s.width / 2 - r.left;
      const cy = s.top + s.height / 2 - r.top;
      const radius = Math.hypot(Math.max(cx, r.width - cx), Math.max(cy, r.height - cy));
      sweep.current.setAttribute(THEME_ATTR, theme);
      const half = TAKEOVER.spinSeconds / 2;

      tl.current = gsap
        .timeline({
          onComplete: () => {
            base.current?.setAttribute(THEME_ATTR, theme);
            gsap.set(sweep.current, { clipPath: `circle(0px at ${cx}px ${cy}px)` });
          },
        })
        .fromTo(
          sweep.current,
          { clipPath: `circle(0px at ${cx}px ${cy}px)` },
          { clipPath: `circle(${radius}px at ${cx}px ${cy}px)`, duration: TAKEOVER.sweepSeconds, ease: TAKEOVER.sweepEase },
          0,
        )
        .to(out, { rotationY: 90, scale: TAKEOVER.spinScale, duration: half, ease: TAKEOVER.spinOutEase }, 0)
        .add(() => {
          root.current?.setAttribute(THEME_ATTR, theme);
          setIndex(next);
          announce(theme);
        }, half)
        .set(out, { autoAlpha: 0 }, half)
        .fromTo(
          inc,
          { autoAlpha: 1, rotationY: -90, scale: TAKEOVER.spinScale },
          { rotationY: 0, scale: 1, duration: half, ease: TAKEOVER.spinInEase },
          half,
        );
    },
    [reduced, announce],
  );

  useEffect(() => {
    registerGsap();
    shoes.current.forEach((el, i) => gsap.set(el, { autoAlpha: i === current.current ? 1 : 0 }));
    if (calm || !root.current) return;
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: `+=${TAKEOVER.pinPercent}%`,
      pin: true,
      snap: { snapTo: 1 / last, duration: TAKEOVER.snapSeconds, ease: TAKEOVER.sweepEase },
      onUpdate: (self) => goTo(Math.round(self.progress * last)),
    });
    trigger.current = st;
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    return () => {
      st.kill();
      trigger.current = null;
      ScrollTrigger.refresh();
    };
  }, [calm, goTo]);

  const pick = (i: number) => {
    const st = trigger.current;
    if (st) {
      const y = st.start + ((st.end - st.start) * i) / last;
      if (lenis) lenis.scrollTo(y);
      else window.scrollTo({ top: y });
      return;
    }
    goTo(i);
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = (index + step + COLORWAYS.length) % COLORWAYS.length;
    pick(i);
    dots.current[i]?.focus();
  };

  const c = COLORWAYS[index];

  return (
    <section
      ref={root}
      id={section.id}
      data-theme={COLORWAYS[0].id}
      aria-labelledby={headingId}
      className="relative isolate flex flex-col overflow-hidden md:min-h-svh px-gutter pb-10 pt-section-top text-fg transition-colors duration-theme ease-theme"
    >
      <div ref={base} data-theme={COLORWAYS[0].id} aria-hidden="true" className="absolute inset-0 -z-10 bg-bg" />
      <div ref={sweep} data-theme={COLORWAYS[0].id} aria-hidden="true" className="absolute inset-0 -z-10 bg-bg [clip-path:circle(0px_at_50%_50%)]" />

      <div className="relative flex items-baseline justify-between gap-6 border-b border-line pb-4">
        <p className="label">
          {section.code} / {section.label}
        </p>
        <p className="label">
          {pad(index + 1)} / {pad(COLORWAYS.length)}
        </p>
      </div>

      <RevealHeading
        id={headingId}
        headline={(calm && section.calm?.headline) || section.headline}
        accent={section.accent}
        className="display relative mt-6 text-display-m md:text-display"
      />

      <div aria-hidden="true" className="pointer-events-none mt-8 flex select-none flex-col items-center text-word md:absolute md:inset-0 md:-z-10 md:mt-0 md:justify-center">
        <p className="hidden font-deva text-display-lg leading-none md:block">{c.devanagari}</p>
        <p className="display text-word-m md:text-display-xl">{c.name}</p>
      </div>

      <div ref={stage} className="relative mx-auto -mt-[7vw] mb-6 aspect-[2/1] max-h-shoe w-full flex-1 perspective-distant md:max-h-none md:my-0 md:w-3/5">
        {COLORWAYS.map((cw, i) => (
          <div
            key={cw.id}
            ref={(el) => {
              shoes.current[i] = el;
            }}
            className={`absolute inset-0 ${i === 0 ? "" : "invisible opacity-0"}`}
          >
            <Image
              src={src(cw.id)}
              alt={`Monsoon 01 in ${cw.name}`}
              fill
              sizes="(max-width: 1023px) 100vw, 60vw"
              className="object-contain"
              priority={i === 0}
            />
          </div>
        ))}
      </div>

      <div className="relative grid grid-cols-1 items-end gap-6 md:grid-cols-3">
        <div aria-live="polite">
          <p className="label mb-2">
            {PRODUCT.name} / {c.name}
          </p>
          <p className="max-w-measure">{c.line}</p>
        </div>

        <div role="radiogroup" aria-label="Choose colorway" className="flex gap-3 md:justify-center" onKeyDown={onKey}>
          {COLORWAYS.map((cw, i) => (
            <button
              key={cw.id}
              ref={(el) => {
                dots.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={i === index}
              aria-label={cw.name}
              tabIndex={i === index ? 0 : -1}
              data-theme={cw.id}
              data-cursor={cw.name}
              onClick={() => pick(i)}
              className="size-11 rounded-full border-2 border-fg bg-bg outline-offset-4 aria-checked:outline aria-checked:outline-2 aria-checked:outline-current"
            />
          ))}
        </div>

        <div className="md:text-right">
          <p className="label">Price</p>
          <p className="display mt-1 whitespace-nowrap text-h2 md:text-count">{PRODUCT.price}</p>
        </div>
      </div>
    </section>
  );
}
