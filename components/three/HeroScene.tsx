"use client";

import { Suspense, use, useMemo } from "react";
import { PerspectiveCamera, View, useGLTF } from "@react-three/drei";
import { PARTICLES } from "@/lib/config";
import { cloudFromImage, cloudFromScene, placeholderCloud, type Cloud } from "@/lib/shoe";
import { Particles } from "./Particles";

export type Palette = { color: string; accent: string };

type SceneProps = {
  palette: Palette;
  track: React.RefObject<HTMLDivElement | null>;
  active: boolean;
  aspect: number;
};

function Fitted({ palette, track, active, aspect, cloud }: SceneProps & { cloud: Cloud }) {
  const { fit } = PARTICLES;
  const height = 2 * Math.tan(((PARTICLES.camera.fov / 2) * Math.PI) / 180) * PARTICLES.camera.z;
  const width = height * aspect;
  const scale = Math.min(width * fit.width, height * fit.maxHeight * PARTICLES.shoeAspect);
  return (
    <group scale={scale} position={[width * fit.x, height * fit.y, 0]}>
      <Particles
        cloud={cloud}
        color={palette.color}
        accent={palette.accent}
        size={PARTICLES.pointSize}
        track={track}
        active={active}
      />
    </group>
  );
}

function ModelScene(props: SceneProps & { url: string }) {
  const { scene } = useGLTF(props.url);
  const cloud = useMemo(() => cloudFromScene(scene, PARTICLES.count), [scene]);
  return <Fitted {...props} cloud={cloud} />;
}

const imageClouds = new Map<string, Promise<Cloud>>();

function loadImageCloud(url: string) {
  let promise = imageClouds.get(url);
  if (!promise) {
    promise = cloudFromImage(url, PARTICLES.count);
    imageClouds.set(url, promise);
  }
  return promise;
}

function ImageScene(props: SceneProps & { url: string }) {
  const cloud = use(loadImageCloud(props.url));
  return <Fitted {...props} cloud={cloud} />;
}

function PlaceholderScene(props: SceneProps) {
  const cloud = useMemo(() => placeholderCloud(PARTICLES.count), []);
  return <Fitted {...props} cloud={cloud} />;
}

export default function HeroScene(props: SceneProps) {
  const { modelUrl: model, imageUrl: image } = PARTICLES;
  return (
    <View className="absolute inset-0">
      <PerspectiveCamera makeDefault fov={PARTICLES.camera.fov} position={[0, 0, PARTICLES.camera.z]} />
      <Suspense fallback={null}>
        {model ? <ModelScene url={model} {...props} /> : image ? <ImageScene url={image} {...props} /> : <PlaceholderScene {...props} />}
      </Suspense>
    </View>
  );
}
