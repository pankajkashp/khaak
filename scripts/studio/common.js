import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";

export const COLORS = { dust: "#e8dfd0", soot: "#141311", haldi: "#f2b11b", mitti: "#9c4224", baarish: "#1f3e4a" };

export function seeded(start) {
  let s = start;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

export function canvasTexture(w, h, draw, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function plaster(color, rand, stains = 40) {
  return canvasTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = rand() > 0.5 ? "rgba(20,19,17,.05)" : "rgba(232,223,208,.05)";
      const r = 1 + rand() * 7;
      g.fillRect(rand() * w, rand() * h, r, r * rand());
    }
    for (let i = 0; i < stains; i++) {
      const x = rand() * w;
      const y = rand() * h * 0.6;
      const len = 80 + rand() * 420;
      const grad = g.createLinearGradient(0, y, 0, y + len);
      grad.addColorStop(0, "rgba(20,19,17,.32)");
      grad.addColorStop(1, "rgba(20,19,17,0)");
      g.fillStyle = grad;
      g.fillRect(x, y, 4 + rand() * 34, len);
    }
  });
}

const groundShader = {
  name: "WetGround",
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uTime: { value: 0 },
    uInside: { value: -999 },
    uPuddle: { value: 0.5 },
    uGlow: { value: new THREE.Color("#1f3e4a") },
    uRings: { value: 1 },
  },
  vertexShader: `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vW;
    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vec4 w = modelMatrix * vec4(position, 1.0);
      vW = w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime, uInside, uPuddle, uRings;
    uniform vec3 uGlow;
    varying vec4 vUv;
    varying vec3 vW;
    float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p) { float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a * n(p); p = p * 2.03 + 7.1; a *= .5; } return s; }
    vec2 rings(vec2 p) {
      vec2 o = vec2(0.);
      for (int k = 0; k < 3; k++) {
        vec2 q = p * (1.6 + float(k) * .9) + float(k) * 13.7;
        vec2 c = floor(q);
        float r = h(c + float(k));
        float t = fract(uTime * 1.3 + r);
        vec2 d = fract(q) - .5 - (vec2(h(c + 3.1), h(c + 9.2)) - .5) * .35;
        float l = length(d);
        o += normalize(d + 1e-4) * sin((l - t * .42) * 70.) * smoothstep(.07, 0., abs(l - t * .42)) * (1. - t);
      }
      return o;
    }
    void main() {
      bool inside = vW.z < uInside;
      vec2 p = vW.xz;
      float pud = smoothstep(uPuddle - .06, uPuddle + .1, fbm(p * .55 + 3.));
      float rough = inside ? .12 : mix(1., .06, pud);
      float grit = fbm(p * 26.);
      vec2 bend = (vec2(n(p * 9.), n(p * 9. + 40.)) - .5) * mix(.03, .006, pud);
      if (!inside) bend += rings(p) * uRings * .006 * (.35 + pud);
      vec2 uv = vUv.xy / vUv.w + bend;
      vec3 refl = vec3(0.);
      float total = 0.;
      for (int i = -10; i <= 10; i++) {
        for (int j = -2; j <= 2; j++) {
          vec2 off = vec2(float(j) * .006, float(i) * .017) * rough;
          off += (vec2(h(p * 91. + float(i)), h(p * 57. + float(i * 3 + j))) - .5) * .014 * rough;
          float w = exp(-float(i * i) * .02);
          refl += min(texture2D(tDiffuse, uv + off).rgb, vec3(3.)) * w;
          total += w;
        }
      }
      refl /= total;
      vec3 v = normalize(cameraPosition - vW);
      float fres = mix(.1, 1., pow(1. - max(v.y, 0.), 4.));
      vec3 base = inside ? vec3(.085, .07, .055) : mix(vec3(.018, .02, .021) * (.6 + grit), uGlow * .05, pud * .6);
      vec3 col = base + refl * (inside ? .32 : mix(.34, .82, pud)) * (.35 + fres * .75);
      gl_FragColor = vec4(col, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
};

export function wetGround(size, options = {}) {
  const ground = new Reflector(new THREE.PlaneGeometry(size, size), {
    textureWidth: 1600,
    textureHeight: 1600,
    clipBias: 0.001,
    shader: groundShader,
    multisample: 4,
  });
  ground.rotation.x = -Math.PI / 2;
  for (const [k, v] of Object.entries(options)) ground.material.uniforms[k].value = v;
  return ground;
}

export function rain(count, box, rand, opacity = 0.35, length = 0.42) {
  const geometry = new THREE.PlaneGeometry(0.006, length);
  const texture = canvasTexture(4, 64, (g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(232,223,208,0)");
    grad.addColorStop(1, "rgba(232,223,208,1)");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  });
  const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.frustumCulled = false;
  const drops = Array.from({ length: count }, () => [box.x[0] + rand() * (box.x[1] - box.x[0]), rand() * box.h, box.z[0] + rand() * (box.z[1] - box.z[0]), 0.8 + rand() * 0.5]);
  const m = new THREE.Matrix4();
  mesh.userData.update = (time, eye = Infinity) => {
    drops.forEach((d, i) => {
      const y = (((d[1] - time * 7 * d[3]) % box.h) + box.h) % box.h;
      m.makeRotationZ(-0.05);
      m.setPosition(d[0] + y * 0.05, Math.abs(d[2] - eye) < 1.6 ? -50 : y, d[2]);
      mesh.setMatrixAt(i, m);
    });
    mesh.instanceMatrix.needsUpdate = true;
  };
  mesh.userData.update(0);
  return mesh;
}

export async function shoePlane(url, width, brightness = 1) {
  const map = await new THREE.TextureLoader().loadAsync(url);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const aspect = map.image.width / map.image.height;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, width / aspect),
    new THREE.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, color: new THREE.Color(brightness, brightness, brightness) }),
  );
  mesh.userData.height = width / aspect;
  return mesh;
}

export function softDisc(inner, outer = "rgba(0,0,0,0)") {
  return canvasTexture(256, 256, (g) => {
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, inner);
    grad.addColorStop(1, outer);
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
  });
}
