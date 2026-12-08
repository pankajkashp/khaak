"use client";

import { PARTICLES } from "@/lib/config";

export function GustButton() {
  return (
    <button
      type="button"
      data-cursor="Blow"
      className="label min-h-11 self-start border border-line px-4"
      onClick={() => window.dispatchEvent(new Event(PARTICLES.gust.event))}
    >
      Blow the dust
    </button>
  );
}
