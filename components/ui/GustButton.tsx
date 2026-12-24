"use client";

import { PARTICLES } from "@/lib/config";

export function GustButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      data-cursor="Blow"
      className={`label min-h-11 border border-line px-4 ${className}`}
      onClick={() => window.dispatchEvent(new Event(PARTICLES.gust.event))}
    >
      Blow the dust
    </button>
  );
}
