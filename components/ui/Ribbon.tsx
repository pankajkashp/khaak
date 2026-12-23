"use client";

import Image from "next/image";
import { useEffect, useRef, type KeyboardEvent } from "react";
import { BREAKPOINTS, WALKED } from "@/lib/config";
import { gsap, registerGsap, ScrollTrigger, useMediaQuery, useReducedMotion } from "@/lib/motion";

const shots = WALKED.shots;
const step = 360 / shots.length;

export function Ribbon() {
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const turn = useRef<(dir: number) => void>(() => {});
  const reduced = useReducedMotion();
  const mobile = useMediaQuery(BREAKPOINTS.mobileQuery);

  useEffect(() => {
    const el = stage.current;
    const ul = list.current;
    if (!el || !ul) return;
    if (mobile) {
      turn.current = (dir) => {
        const card = ul.children[0] as HTMLElement;
        ul.scrollBy({ left: dir * card.offsetWidth, behavior: reduced ? "auto" : "smooth" });
      };
      return;
    }
    registerGsap();
    const cards = Array.from(ul.children) as HTMLElement[];
    const state = { drag: 0, scroll: 0 };
    let velocity = 0;
    let lastX = 0;
    let dragging = false;
    let radius = 0;

    const paint = () => {
      const base = state.drag + state.scroll;
      cards.forEach((card, i) => {
        const angle = base + i * step;
        const rad = (angle * Math.PI) / 180;
        const facing = (Math.cos(rad) + 1) / 2;
        const y = Math.sin(rad * 2) * WALKED.wave * card.offsetHeight;
        card.style.transform = `translate(-50%, -50%) rotateY(${angle}deg) translate3d(0, ${y}px, ${radius}px)`;
        card.style.opacity = String(WALKED.backDim + (1 - WALKED.backDim) * facing);
      });
    };
    const measure = () => {
      radius = (cards[0].offsetWidth * WALKED.gap) / (2 * Math.tan(Math.PI / shots.length));
      el.style.perspective = `${radius * WALKED.perspective}px`;
      ul.style.transform = `translateZ(${-radius}px) rotateX(${WALKED.tilt}deg)`;
      paint();
    };
    const coast = () => {
      velocity *= WALKED.friction;
      state.drag += velocity;
      paint();
      if (Math.abs(velocity) < WALKED.restVelocity) gsap.ticker.remove(coast);
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      gsap.killTweensOf(state, "drag");
      gsap.ticker.remove(coast);
      dragging = true;
      velocity = 0;
      lastX = e.clientX;
      el.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      velocity = (e.clientX - lastX) * WALKED.dragDegPerPx;
      lastX = e.clientX;
      state.drag += velocity;
      paint();
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      if (!reduced) gsap.ticker.add(coast);
    };
    turn.current = (dir) => {
      gsap.ticker.remove(coast);
      const target = Math.round(state.drag / step - dir) * step;
      gsap.to(state, { drag: target, duration: reduced ? 0 : WALKED.keySeconds, ease: WALKED.ease, onUpdate: paint, overwrite: true });
    };
    const st = reduced
      ? null
      : ScrollTrigger.create({
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            state.scroll = (0.5 - self.progress) * WALKED.scrollDeg;
            paint();
          },
        });
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    measure();
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      st?.kill();
      observer.disconnect();
      gsap.ticker.remove(coast);
      gsap.killTweensOf(state);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.style.perspective = "";
      ul.style.transform = "";
      cards.forEach((c) => {
        c.style.transform = "";
        c.style.opacity = "";
      });
    };
  }, [mobile, reduced]);

  const onKey = (e: KeyboardEvent) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    turn.current(dir);
  };

  return (
    <div className="flex flex-col gap-8">
      <div
        ref={stage}
        role="group"
        tabIndex={0}
        aria-label={WALKED.region}
        data-cursor={WALKED.cursorLabel}
        onKeyDown={onKey}
        className="-mx-gutter select-none md:relative md:h-ribbon md:touch-pan-y"
      >
        <ul
          ref={list}
          className="flex snap-x snap-mandatory scroll-px-gutter gap-3 overflow-x-auto px-gutter md:absolute md:inset-0 md:block md:overflow-visible md:px-0 md:transform-3d"
        >
          {shots.map((shot) => (
            <li key={shot.id} className="w-3/4 shrink-0 snap-start md:absolute md:left-1/2 md:top-1/2 md:w-ribbon-card">
              <figure>
                <Image
                  src={`${WALKED.dir}/${shot.id}.webp`}
                  alt={shot.alt}
                  width={WALKED.size}
                  height={WALKED.size}
                  sizes="(max-width: 767px) 75vw, 22vw"
                  draggable={false}
                  className="h-auto w-full"
                />
                <figcaption className="label mt-3">{shot.place}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={() => turn.current(-1)} className="label min-h-11 border border-line px-4">
          {WALKED.previous}
        </button>
        <button type="button" onClick={() => turn.current(1)} className="label min-h-11 border border-line px-4">
          {WALKED.next}
        </button>
      </div>
    </div>
  );
}
