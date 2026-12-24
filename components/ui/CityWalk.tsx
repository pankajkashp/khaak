"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { BREAKPOINTS, SHOE_IMAGES, THREE_CONFIG, WALK } from "@/lib/config";
import { COLORWAYS } from "@/lib/theme";
import { cityAt, footAt, scrollFor, strideShare } from "@/lib/gait";
import { gsap, registerGsap, ScrollTrigger, useCalm, useMediaQuery } from "@/lib/motion";
import { Rain } from "@/lib/rain";
import { Ripples } from "@/lib/ripples";
import { useLenis } from "@/components/ui/SmoothScroll";

const { cities, plates, feet, parallax, pivot } = WALK;
const plate = (view: "desktop" | "mobile", file: string) => `${WALK.dir}/${view}/${file}.webp`;
const slide = (v: number) => `translate3d(${v * 100}%, 0, 0)`;

function Plate({ file, alt, part }: { file: string; alt: string; part: string }) {
  return (
    <picture data-part={part} className="absolute inset-0 block rich:will-change-transform">
      <source media={BREAKPOINTS.portraitQuery} srcSet={plate("mobile", file)} />
      <Image src={plate("desktop", file)} alt={alt} width={plates.width} height={plates.height} unoptimized className="size-full object-cover object-bottom" />
    </picture>
  );
}

function Shoe({ id }: { id: string }) {
  return (
    <div data-part="foot" className="absolute inset-0 rich:will-change-transform">
      <Image
        src={`${SHOE_IMAGES.dir}/${id}.${SHOE_IMAGES.ext}`}
        alt=""
        width={SHOE_IMAGES.width}
        height={SHOE_IMAGES.height}
        sizes="(max-width: 1023px) 80vw, (max-aspect-ratio: 1/1) 82vw, 38vw"
        className="size-full"
      />
    </div>
  );
}

export function CityWalk() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const drizzle = useRef<HTMLCanvasElement>(null);
  const water = useRef<HTMLCanvasElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const [active, setActive] = useState(0);
  const calm = useCalm();
  const portrait = useMediaQuery(BREAKPOINTS.portraitQuery);
  const lenis = useLenis();

  useEffect(() => {
    const el = stage.current;
    const line = bar.current;
    if (calm || !el || !line || !root.current || !drizzle.current || !water.current) return;
    registerGsap();
    const panels = Array.from(el.querySelectorAll<HTMLElement>("[data-panel]")).map((panel) => {
      const all = (name: string, from: Element = panel) => Array.from(from.querySelectorAll<HTMLElement>(`[data-part="${name}"]`));
      return {
        panel,
        layers: [
          { nodes: all("scenery"), rate: parallax.scenery },
          { nodes: all("near"), rate: parallax.near },
          { nodes: all("name"), rate: parallax.name },
          { nodes: all("still"), rate: 1 },
        ],
        feet: Array.from(panel.querySelectorAll("[data-foot]")).map((f) => ({ shoes: all("foot", f), shade: all("shade", f)[0] })),
      };
    });
    const nodes = panels.flatMap((p) => [p.panel, ...p.layers.flatMap((l) => l.nodes), ...p.feet.flatMap((f) => [...f.shoes, f.shade])]);
    const dpr = Math.min(window.devicePixelRatio, THREE_CONFIG.dpr[1]);
    const rain = new Rain(drizzle.current, dpr, portrait ? WALK.rain.mobileShare : 1, WALK.rain);
    const rings = new Ripples(water.current, getComputedStyle(water.current).color, dpr);
    const strides = portrait ? WALK.strides.mobile : WALK.strides.desktop;
    const beat = (x: number, i: number) => x * strides + WALK.restPhase + feet[i].offset;
    const box = { width: 1, height: 1, reach: 0, ground: 0 };
    let landed: number[] | null = null;
    let shown = -1;

    const paint = (x: number) => {
      const poses = feet.map((_, i) => footAt(beat(x, i)));
      panels.forEach((p, i) => {
        const o = x - i;
        const visible = Math.abs(o) < 1;
        p.panel.style.visibility = visible ? "visible" : "hidden";
        if (!visible) return;
        p.panel.style.transform = slide(o);
        for (const layer of p.layers) for (const node of layer.nodes) node.style.transform = slide(-o * layer.rate);
        poses.forEach((pose, n) => {
          const shift = pose.x * box.reach;
          for (const shoe of p.feet[n].shoes) {
            shoe.style.transformOrigin = `${pose.turn > 0 ? pivot.heel : pivot.toe} ${cities[i].sole * 100}%`;
            shoe.style.transform = `translate3d(${shift}px, ${-pose.lift * 100}%, 0) rotate(${pose.turn}deg)`;
          }
          p.feet[n].shade.style.transform = `translate3d(${shift}px, 0, 0)`;
          p.feet[n].shade.style.opacity = String(Math.max(0, 1 - pose.lift * WALK.shadeFade));
        });
      });
      const steps = feet.map((_, i) => Math.floor(beat(x, i)));
      steps.forEach((step, i) => {
        if (!landed || step === landed[i]) return;
        rings.add(0.5 - box.reach / box.width, box.ground + WALK.splash[feet[i].id]);
      });
      landed = steps;
      line.style.transform = `scaleX(${x / (cities.length - 1)})`;
      const nearest = Math.round(x);
      if (nearest === shown) return;
      shown = nearest;
      setActive(nearest);
    };

    const opening = gsap.fromTo(
      el,
      { clipPath: `inset(${WALK.opening})` },
      { clipPath: "inset(0% 0%)", ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top top", scrub: true } },
    );
    const wind = { v: 0 };
    const tilt = gsap.quickTo(wind, "v", { duration: WALK.lean.seconds, ease: "power3.out", onUpdate: () => rain.lean(wind.v) });
    const clamp = gsap.utils.clamp(-WALK.lean.max, WALK.lean.max);
    const st = ScrollTrigger.create({
      trigger: root.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        paint(cityAt(self.progress));
        tilt(clamp(-self.getVelocity() * WALK.lean.perPx));
      },
    });
    trigger.current = st;
    const settle = () => tilt(0);
    ScrollTrigger.addEventListener("scrollEnd", settle);

    const measure = () => {
      const ground = el.querySelector<HTMLElement>("[data-ground]");
      box.width = el.clientWidth;
      box.height = el.clientHeight;
      box.reach = ((1 - parallax.scenery) * box.width * strideShare) / strides;
      if (ground) box.ground = (ground.offsetTop + ground.offsetHeight) / box.height;
      rain.resize();
      rings.resize();
      paint(cityAt(st.progress));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    const sight = new IntersectionObserver(([entry]) => rain.show(entry.isIntersecting));
    sight.observe(el);
    measure();

    return () => {
      ScrollTrigger.removeEventListener("scrollEnd", settle);
      observer.disconnect();
      sight.disconnect();
      rain.destroy();
      rings.destroy();
      st.kill();
      trigger.current = null;
      opening.scrollTrigger?.kill();
      opening.kill();
      gsap.killTweensOf(wind);
      el.style.clipPath = "";
      nodes.forEach((node) => node.removeAttribute("style"));
    };
  }, [calm, portrait]);

  const jump = useCallback(
    (i: number) => {
      const st = trigger.current;
      if (!st) return;
      const y = st.start + (st.end - st.start) * scrollFor(i);
      if (lenis) lenis.scrollTo(y, { duration: WALK.jumpSeconds });
      else window.scrollTo({ top: y });
    },
    [lenis],
  );

  return (
    <div
      ref={root}
      id={WALK.id}
      data-theme="kaajal"
      className="relative text-fg rich:h-[calc(var(--screens)*100svh)]"
      style={{ "--screens": WALK.scrollScreens + 1 } as CSSProperties}
    >
      <div ref={stage} className="rich:sticky rich:top-0 rich:h-svh rich:overflow-hidden rich:bg-bg calm:grid calm:gap-1 walk-stack">
        {cities.map((city, i) => {
          const way = COLORWAYS.find((c) => c.id === city.shoe);
          return (
            <article
              key={city.id}
              data-panel
              aria-labelledby={`${WALK.id}-${city.id}`}
              className={`walk-card isolate overflow-hidden rich:absolute rich:inset-0 rich:will-change-transform calm:relative ${i ? "rich:invisible" : ""}`}
            >
              <Plate part="scenery" file={city.id} alt={city.alt} />
              <div aria-hidden="true" className="walk-grade absolute inset-0" />
              <div data-part="name" className="walk-title absolute inset-x-0 flex flex-col items-center rich:will-change-transform">
                <p aria-hidden="true" className="walk-deva font-deva leading-none text-haldi">
                  {city.devanagari}
                </p>
                <h3 id={`${WALK.id}-${city.id}`} className="display walk-name mt-2 whitespace-nowrap" style={{ "--size": city.size } as CSSProperties}>
                  {city.name}
                </h3>
              </div>
              <Plate part="near" file={`${city.id}-near`} alt="" />
              <div aria-hidden="true" className="walk-floor absolute inset-x-0 bottom-0 h-1/2" />

              <div data-part="still" className="absolute inset-0 rich:will-change-transform">
                <div
                  data-ground
                  role="img"
                  aria-label={`Monsoon 01 in ${way?.name}`}
                  className="walk-ground absolute left-1/2"
                  style={{ "--light": city.light, "--sole": `${city.sole * 100}%` } as CSSProperties}
                >
                  {feet.map((foot) => (
                    <div key={foot.id} data-foot={foot.id} className="walk-foot">
                      <div className="walk-mirror">
                        <Shoe id={city.shoe} />
                      </div>
                      <div data-part="shade" className="walk-shade" />
                      <Shoe id={city.shoe} />
                    </div>
                  ))}
                </div>
                <div className="absolute inset-x-0 bottom-5 flex items-end justify-between gap-6 px-gutter md:bottom-28">
                  <p className="label">
                    {way?.name} <span className="font-deva">{way?.devanagari}</span>
                  </p>
                  <p className="label text-right">{city.note}</p>
                </div>
              </div>
            </article>
          );
        })}
        <canvas ref={water} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full text-dust calm:hidden" />
        <canvas ref={drizzle} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full text-dust calm:hidden" />
        <div role="group" aria-label={WALK.label} className="absolute inset-x-0 bottom-0 px-gutter pb-5 calm:hidden">
          <div aria-hidden="true" className="h-0.5 bg-line">
            <div ref={bar} className="h-full walk-bar origin-right bg-haldi" />
          </div>
          <div className="flex flex-row-reverse justify-between">
            {cities.map((city, i) => (
              <button key={city.id} type="button" aria-current={i === active ? "true" : undefined} onClick={() => jump(i)} className="label min-h-12 aria-[current]:text-haldi">
                {city.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
