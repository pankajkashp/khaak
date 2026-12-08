"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { THREE_CONFIG } from "@/lib/config";
import { useReducedMotion } from "@/lib/motion";

const SharedCanvas = dynamic(() => import("./SharedCanvas"), { ssr: false });

export function CanvasRoot() {
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, THREE_CONFIG.idleTimeoutMs));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => setReady(true), { timeout: THREE_CONFIG.idleTimeoutMs });
    return () => cancel(id);
  }, [reduced]);

  if (!ready || reduced) return null;
  return <SharedCanvas />;
}
