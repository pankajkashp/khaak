"use client";

import { useEffect, useId, useRef, useState } from "react";
import { NAV, SECTIONS, SITE, TAKEOVER } from "@/lib/config";
import { THEME_ATTR } from "@/lib/theme";
import { registerGsap, ScrollTrigger } from "@/lib/motion";

export function Nav() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    registerGsap();
    const nav = ref.current;
    if (!nav) return;
    let active: string | null = null;
    const liveTheme = (id: string, fallback: string) =>
      document.getElementById(id)?.getAttribute(THEME_ATTR) ?? fallback;
    const triggers = SECTIONS.map((section) =>
      ScrollTrigger.create({
        trigger: `#${section.id}`,
        start: `top top+=${NAV.heightPx / 2}`,
        end: `bottom top+=${NAV.heightPx / 2}`,
        onToggle: (self) => {
          if (!self.isActive) return;
          active = section.id;
          nav.setAttribute(THEME_ATTR, liveTheme(section.id, section.theme));
        },
      }),
    );
    const onTheme = (e: Event) => {
      const section = SECTIONS.find((s) => s.id === active);
      if (section) nav.setAttribute(THEME_ATTR, liveTheme(section.id, (e as CustomEvent<string>).detail));
    };
    window.addEventListener(TAKEOVER.themeEvent, onTheme);
    const solid = ScrollTrigger.create({
      trigger: NAV.solidAfter,
      start: "bottom top",
      end: "max",
      onToggle: (self) => nav.toggleAttribute("data-solid", self.isActive),
    });
    return () => {
      window.removeEventListener(TAKEOVER.themeEvent, onTheme);
      triggers.forEach((t) => t.kill());
      solid.kill();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      ref={ref}
      data-theme={SECTIONS[0].theme}
      className="group/nav fixed inset-x-0 top-0 z-50 text-fg transition-colors duration-theme ease-theme data-[solid]:bg-bg"
    >
      <nav aria-label="Main" className="flex h-nav items-center justify-between px-gutter">
        <a href="#top" className="display text-wordmark tracking-label" aria-label={`${SITE.name}, back to top`}>
          {SITE.name}
        </a>
        <ul className="hidden gap-10 md:flex">
          {NAV.links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="label underline-offset-4 hover:underline">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-6">
          <a href="#drop" className="label inline-flex min-h-11 items-center">
            Bag ({NAV.cartCount})
          </a>
          <button
            type="button"
            className="label min-h-11 min-w-11 md:hidden"
            aria-expanded={open}
            aria-controls={menuId}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </nav>
      <div id={menuId} hidden={!open} className="border-t border-line bg-bg px-gutter pb-10 pt-6 md:hidden">
        <ul className="flex flex-col gap-4">
          {NAV.links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="display text-menu" onClick={() => setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
