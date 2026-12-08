"use client";

import { Suspense, use, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { PerspectiveCamera, View, useGLTF } from "@react-three/drei";
import { BREAKPOINTS, PARTICLES } from "@/lib/config";
import { useMediaQuery, useReducedMotion } from "@/lib/motion";
import { cloudFromImage, cloudFromScene, placeholderCloud, type Cloud } from "@/lib/shoe";
import { Particles } from "./Particles";

type Palette = { color: string; accent: string };

type SceneProps = {
  mobile: boolean;
  palette: Palette;
  track: React.RefObject<HTMLDivElement | null>;
  active: boolean;
  aspect: number;
};

function Fitted({ mobile, palette, track, active, aspect, cloud }: SceneProps & { cloud: Cloud }) {
  const fit = mobile ? PARTICLES.fit.mobile : PARTICLES.fit.desktop;
  const height = 2 * Math.tan(((PARTICLES.camera.fov / 2) * Math.PI) / 180) * PARTICLES.camera.z;
  const width = height * aspect;
  const scale = Math.min(width * fit.width, height * fit.maxHeight * PARTICLES.shoeAspect);
  return (
    <group scale={scale} position={[width * fit.x, height * fit.y, 0]}>
      <Particles
        cloud={cloud}
        color={palette.color}
        accent={palette.accent}
        size={mobile ? PARTICLES.pointSize.mobile : PARTICLES.pointSize.desktop}
        track={track}
        active={active}
      />
    </group>
  );
}

function ModelScene(props: SceneProps & { url: string }) {
  const { scene } = useGLTF(props.url);
  const count = props.mobile ? PARTICLES.count.mobile : PARTICLES.count.desktop;
  const cloud = useMemo(() => cloudFromScene(scene, count), [scene, count]);
  return <Fitted {...props} cloud={cloud} />;
}

const imageClouds = new Map<string, Promise<Cloud>>();

function loadImageCloud(url: string, count: number) {
  const key = `${url}#${count}`;
  let promise = imageClouds.get(key);
  if (!promise) {
    promise = cloudFromImage(url, count);
    imageClouds.set(key, promise);
  }
  return promise;
}

function ImageScene(props: SceneProps & { url: string }) {
  const count = props.mobile ? PARTICLES.count.mobile : PARTICLES.count.desktop;
  const cloud = use(loadImageCloud(props.url, count));
  return <Fitted {...props} cloud={cloud} />;
}

function PlaceholderScene(props: SceneProps) {
  const count = props.mobile ? PARTICLES.count.mobile : PARTICLES.count.desktop;
  const cloud = useMemo(() => placeholderCloud(count), [count]);
  return <Fitted {...props} cloud={cloud} />;
}

export function HeroStage({ className = "" }: { className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [palette, setPalette] = useState<Palette | null>(null);
  const [aspect, setAspect] = useState(0);
  const reduced = useReducedMotion();
  const mobile = useMediaQuery(BREAKPOINTS.mobileQuery);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const styles = getComputedStyle(el);
    setPalette({
      color: styles.getPropertyValue("--theme-fg").trim(),
      accent: styles.getPropertyValue("--color-haldi").trim(),
    });
    const io = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (height > 0) setAspect(width / height);
    });
    io.observe(el);
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  const model = PARTICLES.modelUrl;
  const image = PARTICLES.imageUrl;
  const ready = !reduced && palette && aspect > 0;

  return (
    <div ref={track} data-cursor={PARTICLES.cursorLabel} className={`relative ${className}`}>
      {ready && (
        <View className="absolute inset-0">
          <PerspectiveCamera makeDefault fov={PARTICLES.camera.fov} position={[0, 0, PARTICLES.camera.z]} />
          <Suspense fallback={null}>
            {model ? (
              <ModelScene url={model} mobile={mobile} palette={palette} track={track} active={active} aspect={aspect} />
            ) : image ? (
              <ImageScene url={image} mobile={mobile} palette={palette} track={track} active={active} aspect={aspect} />
            ) : (
              <PlaceholderScene mobile={mobile} palette={palette} track={track} active={active} aspect={aspect} />
            )}
          </Suspense>
        </View>
      )}
      {reduced && image && (
        <Image src={image} alt={PARTICLES.imageAlt} fill sizes="(max-width: 767px) 100vw, 66vw" className="object-contain" />
      )}
      <p className="sr-only">A sneaker made of dust points. Move the cursor or press Blow the dust to scatter it.</p>
    </div>
  );
}
