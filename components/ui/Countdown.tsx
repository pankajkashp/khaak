"use client";

import { useSyncExternalStore } from "react";
import { DROP } from "@/lib/config";

const subscribe = (cb: () => void) => {
  const id = window.setInterval(cb, DROP.tickMs);
  return () => window.clearInterval(id);
};
const now = () => Math.floor(Date.now() / DROP.tickMs);
const server = () => null;
const target = Date.parse(DROP.date);

export function Countdown() {
  const tick = useSyncExternalStore(subscribe, now, server);
  const left = tick === null ? null : Math.max(0, target - tick * DROP.tickMs);

  return (
    <div className="flex flex-col gap-3">
      <p className="label">
        Drops <time dateTime={DROP.date}>{DROP.dateLabel}</time>
      </p>
      <div role="timer" aria-label={DROP.copy.countdown}>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-4 md:flex md:gap-x-[1.4vw]">
          {DROP.units.map((unit) => (
            <div key={unit.label} className="flex flex-col-reverse gap-1">
              <dt className="label">{unit.label}</dt>
              <dd className="display text-h2 tabular-nums md:text-count">
                {left === null ? "--" : String(Math.floor(left / unit.ms) % unit.mod).padStart(2, "0")}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
