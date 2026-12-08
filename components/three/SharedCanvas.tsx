"use client";

import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";
import { THREE_CONFIG } from "@/lib/config";

export default function SharedCanvas() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1]">
      <Canvas
        frameloop="demand"
        dpr={THREE_CONFIG.dpr}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        eventSource={document.body}
        eventPrefix="client"
      >
        <View.Port />
      </Canvas>
    </div>
  );
}
