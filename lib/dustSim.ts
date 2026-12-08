import * as THREE from "three";
import { PARTICLES } from "./config";
import type { Cloud } from "./shoe";

const vertex = /* glsl */ `
  attribute float aRand;
  attribute float aAccent;
  varying float vAccent;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uJitter;
  void main() {
    vec3 p = position;
    p.x += sin(uTime * 0.7 + aRand * 31.0) * uJitter;
    p.y += cos(uTime * 0.5 + aRand * 17.0) * uJitter;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * uPixelRatio * (0.7 + aRand * 0.6) * (1.0 + aAccent * 0.15);
    vAccent = aAccent;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uAccent;
  varying float vAccent;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(mix(uColor, uAccent, vAccent), smoothstep(0.5, 0.15, d));
    #include <colorspace_fragment>
  }
`;

export type PointerState = { x: number; y: number; dx: number; dy: number; pushing: boolean };

export class DustSim {
  readonly geometry = new THREE.BufferGeometry();
  readonly material: THREE.ShaderMaterial;
  private home: Float32Array;
  private pos: Float32Array;
  private vel: Float32Array;
  private rand: Float32Array;
  private count: number;
  private gustLevel = 0;
  private awake = true;

  constructor(cloud: Cloud, color: string, accent: string, size: number, pixelRatio: number) {
    const count = cloud.count;
    this.count = count;
    this.home = cloud.positions;
    this.pos = this.home.slice();
    this.vel = new Float32Array(count * 3);
    this.rand = new Float32Array(count);
    for (let i = 0; i < count; i++) this.rand[i] = Math.random();
    this.geometry.setAttribute("position", new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    this.geometry.setAttribute("aRand", new THREE.BufferAttribute(this.rand, 1));
    this.geometry.setAttribute("aAccent", new THREE.BufferAttribute(cloud.accent, 1));
    this.material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: size },
        uPixelRatio: { value: pixelRatio },
        uJitter: { value: PARTICLES.jitter },
        uColor: { value: new THREE.Color(color) },
        uAccent: { value: new THREE.Color(accent) },
      },
    });
  }

  gust() {
    this.gustLevel = 1;
    this.awake = true;
  }

  wake() {
    this.awake = true;
  }

  step(time: number, delta: number, ptr: PointerState) {
    this.material.uniforms.uTime.value = time;
    const g = this.gustLevel;
    if (g > 0) this.gustLevel = Math.max(0, g - delta / PARTICLES.gust.seconds);
    if (!this.awake && !ptr.pushing && g <= 0) return;

    const sim = PARTICLES.sim;
    const gs = PARTICLES.gust;
    const { home, pos, vel, rand, count } = this;
    const r2 = sim.radius * sim.radius;
    const speed = Math.hypot(ptr.dx, ptr.dy);
    const dirX = speed > 0 ? ptr.dx / speed : 0;
    const dirY = speed > 0 ? ptr.dy / speed : 0;
    const windGain = Math.min(1, speed / sim.radius);
    let energy = 0;

    for (let i = 0; i < count; i++) {
      const k = i * 3;
      let vx = vel[k];
      let vy = vel[k + 1];
      let vz = vel[k + 2];
      if (ptr.pushing) {
        const dx = pos[k] - ptr.x;
        const dy = pos[k + 1] - ptr.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < r2) {
          const d = Math.sqrt(d2) || sim.sleepEpsilon;
          const f = (1 - d / sim.radius) * sim.force;
          const a = Math.sin(home[k] * sim.swirlFreq + time) * Math.cos(home[k + 1] * sim.swirlFreq - time) * sim.swirl * Math.PI;
          const bx = dirX * windGain + (dx / d) * (1 - windGain);
          const by = dirY * windGain + (dy / d) * (1 - windGain);
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          vx += (bx * ca - by * sa) * f;
          vy += (bx * sa + by * ca) * f;
          vz += (rand[i] - 0.5) * f;
        }
      }
      if (g > 0) {
        const f = g * gs.strength * (gs.base + rand[i]) * delta;
        vx += f;
        vy += f * (rand[i] - gs.liftBias) * gs.lift;
        vz += f * (rand[i] - 0.5);
      }
      vx = (vx + (home[k] - pos[k]) * sim.spring) * sim.damping;
      vy = (vy + (home[k + 1] - pos[k + 1]) * sim.spring) * sim.damping;
      vz = (vz + (home[k + 2] - pos[k + 2]) * sim.spring) * sim.damping;
      pos[k] += vx;
      pos[k + 1] += vy;
      pos[k + 2] += vz;
      vel[k] = vx;
      vel[k + 1] = vy;
      vel[k + 2] = vz;
      energy += Math.abs(vx) + Math.abs(vy) + Math.abs(vz);
    }
    this.awake = energy / count > sim.sleepEpsilon;
    this.geometry.getAttribute("position").needsUpdate = true;
  }

  dispose() {
    this.geometry.dispose();
    this.material.dispose();
  }
}
