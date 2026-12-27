"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { THREE_CONFIG } from "@/lib/config";
import { useCalm } from "@/lib/motion";

const SharedCanvas = dynamic(() => import("./SharedCanvas"), { ssr: false });

export function CanvasRoot() {
  const calm = useCalm();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (calm) return;
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, THREE_CONFIG.idleTimeoutMs));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => setReady(true), { timeout: THREE_CONFIG.idleTimeoutMs });
    return () => cancel(id);
  }, [calm]);

  if (!ready || calm) return null;
  return <SharedCanvas />;
}
