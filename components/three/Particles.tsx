"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { PARTICLES } from "@/lib/config";
import { DustSim, type PointerState } from "@/lib/dustSim";
import type { Cloud } from "@/lib/shoe";

type Props = {
  cloud: Cloud;
  color: string;
  accent: string;
  size: number;
  track: RefObject<HTMLElement | null>;
  active: boolean;
};

export function Particles({ cloud, color, accent, size, track, active }: Props) {
  const points = useRef<THREE.Points>(null);
  const camera = useThree((s) => s.camera);
  const invalidate = useThree((s) => s.invalidate);
  const pixelRatio = useThree((s) => s.gl.getPixelRatio());
  const sim = useMemo(() => new DustSim(cloud, color, accent, size, pixelRatio), [cloud, color, accent, size, pixelRatio]);
  const pointer = useRef({ x: 0, y: 0, px: 0, py: 0, inside: false, moved: false });

  useEffect(() => () => sim.dispose(), [sim]);

  useEffect(() => {
    const toLocal = (clientX: number, clientY: number) => {
      const el = track.current;
      const parent = points.current?.parent;
      if (!el || !parent) return null;
      const r = el.getBoundingClientRect();
      const nx = ((clientX - r.left) / r.width) * 2 - 1;
      const ny = -((clientY - r.top) / r.height) * 2 + 1;
      const cam = camera as THREE.PerspectiveCamera;
      const halfH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z;
      const halfW = halfH * (r.width / r.height);
      const s = parent.scale.x;
      return {
        x: (nx * halfW - parent.position.x) / s,
        y: (ny * halfH - parent.position.y) / s,
        inside: Math.abs(nx) <= 1 && Math.abs(ny) <= 1,
      };
    };
    const onMove = (e: PointerEvent) => {
      const p = toLocal(e.clientX, e.clientY);
      if (!p) return;
      const ref = pointer.current;
      if (!ref.inside && p.inside) {
        ref.px = p.x;
        ref.py = p.y;
      }
      ref.x = p.x;
      ref.y = p.y;
      ref.inside = p.inside;
      ref.moved = true;
      if (p.inside) {
        sim.wake();
        invalidate();
      }
    };
    const onGust = () => {
      sim.gust();
      invalidate();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener(PARTICLES.gust.event, onGust);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener(PARTICLES.gust.event, onGust);
    };
  }, [camera, invalidate, track, sim]);

  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);

  useFrame((state, delta) => {
    if (!active) return;
    const p = pointer.current;
    const frame: PointerState = { x: p.x, y: p.y, dx: p.x - p.px, dy: p.y - p.py, pushing: p.inside && p.moved };
    p.px = p.x;
    p.py = p.y;
    p.moved = false;
    sim.step(state.clock.elapsedTime, delta, frame);
    invalidate();
  });

  return <points ref={points} geometry={sim.geometry} material={sim.material} frustumCulled={false} />;
}
