import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

const lattice = new Float32Array(65536).map((_, i) => {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
});
const cell = (x, y, period, seed) => lattice[((((y % period) + period) % period) * 257 + (((x % period) + period) % period) + seed * 911) & 65535];

function noise(x, y, period, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let fx = x - ix;
  let fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = cell(ix, iy, period, seed);
  const b = cell(ix + 1, iy, period, seed);
  const c = cell(ix, iy + 1, period, seed);
  const d = cell(ix + 1, iy + 1, period, seed);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

export function fbm(u, v, period, octaves, seed) {
  let sum = 0;
  let amp = 0.5;
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise(u * period, v * period, period, seed + o);
    period *= 2;
    amp *= 0.5;
  }
  return sum;
}

const step = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function textures(size, shade) {
  const make = () => {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    return [c, g, g.createImageData(size, size)];
  };
  const [cc, cg, color] = make();
  const [rc, rg, relief] = make();
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const k = (y * size + x) * 4;
      const [r, g, b, height, rough] = shade(x / size, y / size);
      color.data.set([r, g, b, 255], k);
      relief.data.set([height * 255, rough * 255, 0, 255], k);
    }
  }
  cg.putImageData(color, 0, 0);
  rg.putImageData(relief, 0, 0);
  const wrap = (canvas, srgb) => {
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 16;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  return { map: wrap(cc, true), relief: wrap(rc, false) };
}

const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function damp(material) {
  material.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWorld;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWorld = (modelMatrix * vec4(position, 1.)).xyz;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWorld;")
      .replace("#include <map_fragment>", `#include <map_fragment>
        float edge = sin(vWorld.x * 3.1 + vWorld.z * 2.3) * .16 + sin(vWorld.z * 7.7 + vWorld.x * 6.1) * .07;
        float wet = 1. - smoothstep(.15, 1.25, vWorld.y + edge);
        diffuseColor.rgb *= mix(1., .42, wet);`)
      .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .38, wet);");
  };
  return material;
}

export function plasterMaterial(color, { under = "#8d8071", peel = 0.62, seed = 1, grime = 0.55, bump = 1.6 } = {}) {
  const top = rgb(color);
  const low = rgb(under);
  const soot = [24, 21, 18];
  const { map, relief } = textures(1024, (u, v) => {
    const broad = fbm(u, v, 4, 5, seed);
    const fine = fbm(u, v, 48, 3, seed + 20);
    const run = fbm(u, v * 0.12, 32, 3, seed + 40) * fbm(u, v, 3, 3, seed + 60);
    const flake = step(peel, peel + 0.025, broad * 0.8 + fine * 0.2);
    let c = mix3(top, low, flake);
    c = mix3(c, soot, step(0.2, 0.42, run) * grime);
    const tone = 0.74 + broad * 0.32 + (fine - 0.45) * 0.3;
    return [c[0] * tone, c[1] * tone, c[2] * tone, 0.5 - flake * 0.3 + (fine - 0.4) * 0.4, 0.82 + fine * 0.15];
  });
  return damp(new THREE.MeshStandardMaterial({ map, bumpMap: relief, bumpScale: bump, roughness: 0.9 }));
}

export function woodMaterial(color, seed = 3, roughness = 0.55) {
  const base = rgb(color);
  const { map, relief } = textures(512, (u, v) => {
    const warp = fbm(u, v, 3, 3, seed) * 0.12;
    const grain = fbm(u + warp, v * 0.06, 64, 3, seed + 8);
    const tone = 0.55 + grain * 0.95;
    return [base[0] * tone, base[1] * tone, base[2] * tone, grain, 0.6];
  });
  return new THREE.MeshStandardMaterial({ map, bumpMap: relief, bumpScale: 0.6, roughness });
}

export function stoneMaterial(color, seed = 5) {
  const base = rgb(color);
  const { map, relief } = textures(1024, (u, v) => {
    const rows = 5;
    const row = Math.floor(v * rows);
    const shift = lattice[row * 37 + seed];
    const cu = u * 3 + shift;
    const col = Math.floor(cu) % 3;
    const fu = cu - Math.floor(cu);
    const fv = v * rows - row;
    const wob = (fbm(u, v, 24, 3, seed) - 0.45) * 0.05;
    const joint = step(0.012, 0.035, Math.min(fu, 1 - fu) + wob) * step(0.02, 0.055, Math.min(fv, 1 - fv) + wob);
    const id = lattice[row * 91 + col * 17 + seed];
    const fine = fbm(u, v, 32, 4, seed + 9);
    const tone = (0.55 + id * 0.35 + (fine - 0.45) * 0.8) * (0.3 + joint * 0.7);
    return [base[0] * tone, base[1] * tone, base[2] * tone, joint * 0.6 + fine * 0.4, 0.75];
  });
  return new THREE.MeshStandardMaterial({ map, bumpMap: relief, bumpScale: 2, roughness: 0.8 });
}

export function tileMaterial(colors) {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d");
  const s = 512;
  for (let i = 0; i < 4; i++) {
    const x = (i % 2) * s;
    const y = Math.floor(i / 2) * s;
    g.save();
    g.translate(x + s / 2, y + s / 2);
    g.fillStyle = colors.field;
    g.fillRect(-s / 2, -s / 2, s, s);
    for (let q = 0; q < 4; q++) {
      g.rotate(Math.PI / 2);
      g.fillStyle = colors.dark;
      g.beginPath();
      g.moveTo(-s / 2, -s / 2);
      g.arc(-s / 2, -s / 2, s * 0.32, 0, Math.PI / 2);
      g.fill();
      g.fillStyle = colors.accent;
      g.beginPath();
      g.moveTo(-s / 2, -s / 2);
      g.arc(-s / 2, -s / 2, s * 0.17, 0, Math.PI / 2);
      g.fill();
      g.fillStyle = colors.dark;
      g.beginPath();
      g.ellipse(0, -s * 0.2, s * 0.06, s * 0.17, 0, 0, 7);
      g.fill();
    }
    g.fillStyle = colors.accent;
    g.beginPath();
    g.arc(0, 0, s * 0.06, 0, 7);
    g.fill();
    g.strokeStyle = "rgba(20,19,17,.75)";
    g.lineWidth = 5;
    g.strokeRect(-s / 2, -s / 2, s, s);
    g.restore();
  }
  const image = g.getImageData(0, 0, 1024, 1024);
  for (let y = 0; y < 1024; y++) for (let x = 0; x < 1024; x++) {
    const tone = 0.72 + fbm(x / 1024, y / 1024, 8, 5, 77) * 0.5;
    const k = (y * 1024 + x) * 4;
    for (let n = 0; n < 3; n++) image.data[k + n] *= tone;
  }
  g.putImageData(image, 0, 0);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 16;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.45 });
}

export function mirrorFloor(scene, floors, shift = 4) {
  const mirror = new Reflector(new THREE.PlaneGeometry(1, 1), { textureWidth: 1280, textureHeight: 1280, clipBias: 0.002, multisample: 0 });
  mirror.rotation.x = -Math.PI / 2;
  mirror.layers.disableAll();
  scene.add(mirror);
  const shared = { tMirror: { value: mirror.getRenderTarget().texture }, mirrorMatrix: { value: new THREE.Matrix4() }, uSample: { value: 0 }, uShift: { value: shift } };
  for (const { mesh, puddles, rough, strength } of floors) {
    mesh.material.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, shared, { uPuddles: { value: puddles }, uRough: { value: rough }, uStrength: { value: strength } });
      s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWorld;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvWorld = (modelMatrix * vec4(position, 1.)).xyz;");
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", `#include <common>
          varying vec3 vWorld;
          uniform sampler2D tMirror; uniform mat4 mirrorMatrix;
          uniform float uShift, uSample, uPuddles, uRough, uStrength;
          float h1(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
          float n1(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
            return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
          float f1(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * n1(p); p = p * 2.03 + 7.1; a *= .5; } return s; }`)
        .replace("#include <map_fragment>", `#include <map_fragment>
          float pool = uPuddles > 0. ? smoothstep(.43, .56, f1(vWorld.xz * vec2(1.05, .6) + uShift)) : 0.;
          diffuseColor.rgb *= mix(1., .3, pool * uPuddles);`)
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, .2, pool);")
        .replace("#include <opaque_fragment>", `
          vec4 m = mirrorMatrix * vec4(vWorld, 1.);
          vec2 muv = m.xy / m.w;
          float spread = uRough * mix(1., .05, pool);
          vec2 ripple = (vec2(n1(vWorld.xz * 11.), n1(vWorld.xz * 11. + 40.)) - .5) * mix(.018, .005, pool) * step(.001, uPuddles);
          vec3 glint = vec3(0.);
          for (int i = 0; i < 6; i++) {
            vec2 seed = gl_FragCoord.xy + vec2(uSample * 17. + float(i) * 71., uSample * 31. + float(i) * 13.);
            float a = h1(seed) * 6.2831, r = sqrt(-log(max(h1(seed + 5.3), 1e-3)));
            glint += min(texture2D(tMirror, muv + ripple + vec2(cos(a) * .25, sin(a)) * r * spread).rgb, vec3(9.));
          }
          glint /= 6.;
          vec3 toEye = normalize(cameraPosition - vWorld);
          float fres = mix(.05, 1., pow(1. - max(toEye.y, 0.), 4.));
          outgoingLight += glint * fres * uStrength * mix(.62, 1.15, pool);
          #include <opaque_fragment>`);
    };
  }
  return (index, renderer, camera) => {
    shared.uSample.value = index;
    for (const f of floors) f.mesh.visible = false;
    mirror.updateMatrixWorld();
    mirror.forceUpdate = true;
    mirror.getReflectionCamera(camera).layers.enable(1);
    mirror.onBeforeRender(renderer, scene, camera);
    shared.mirrorMatrix.value.copy(mirror.material.uniforms.textureMatrix.value).multiply(mirror.matrixWorld.clone().invert());
    for (const f of floors) f.mesh.visible = true;
  };
}
