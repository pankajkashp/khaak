import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

const vertexShader = `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

export function halton(index, base) {
  let f = 1;
  let r = 0;
  for (let i = index + 1; i > 0; i = Math.floor(i / base)) {
    f /= base;
    r += f * (i % base);
  }
  return r;
}

export function progressive(renderer, made, w, h, samples, cut = false) {
  const shot = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
  const sum = new THREE.WebGLRenderTarget(w, h, { type: THREE.FloatType, depthBuffer: false });
  const add = new FullScreenQuad(
    new THREE.ShaderMaterial({
      uniforms: { tShot: { value: shot.texture }, weight: { value: 1 / samples } },
      vertexShader,
      fragmentShader: `varying vec2 vUv; uniform sampler2D tShot; uniform float weight;
        void main() { gl_FragColor = vec4(min(texture2D(tShot, vUv).rgb, vec3(14.)) * weight, texture2D(tShot, vUv).a * weight); }`,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false,
    }),
  );
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType }));
  composer.setPixelRatio(1);
  const source = new ShaderPass(new THREE.ShaderMaterial({
    uniforms: { tSum: { value: sum.texture } }, vertexShader,
    fragmentShader: `varying vec2 vUv; uniform sampler2D tSum; void main() { vec4 c = texture2D(tSum, vUv); gl_FragColor = vec4(${cut ? "c.rgb / max(c.a, .002)" : "c.rgb"}, 1.); }`,
  }));
  composer.addPass(source);
  if (!cut) composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), made.bloom, 0.75, 0.9));
  composer.addPass(new ShaderPass(new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: null } }, vertexShader,
    fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse;
      void main() {
        vec3 c = texture2D(tDiffuse, vUv).rgb;
        float l = dot(c, vec3(.2126, .7152, .0722));
        c = mix(vec3(l), c, ${made.saturation.toFixed(2)});
        c += vec3(.0, .0035, .006) * (1. - smoothstep(0., .2, l));
        vec2 q = vUv - .5;
        c *= 1. - dot(q, q) * ${(made.vignette ?? 0.55).toFixed(2)};
        gl_FragColor = vec4(max(c, vec3(0.)), 1.);
      }`,
  })));
  composer.addPass(new OutputPass());

  const { camera } = made;
  const right = new THREE.Vector3();
  const up = new THREE.Vector3();
  const home = new THREE.Vector3();
  const matte = new FullScreenQuad(new THREE.ShaderMaterial({
    uniforms: { tSum: { value: sum.texture } }, vertexShader,
    fragmentShader: `varying vec2 vUv; uniform sampler2D tSum; void main() { gl_FragColor = vec4(vec3(clamp(texture2D(tSum, vUv).a, 0., 1.)), 1.); }`,
    toneMapped: false,
  }));
  const render = (p) => {
    made.update(p);
    camera.updateMatrixWorld();
    camera.updateProjectionMatrix();
    const base = camera.projectionMatrix.clone();
    home.copy(camera.position);
    right.setFromMatrixColumn(camera.matrixWorld, 0);
    up.setFromMatrixColumn(camera.matrixWorld, 1);
    const { focus, aperture } = made.lens;
    renderer.setRenderTarget(sum);
    renderer.setClearColor(0x000000, cut ? 0 : 1);
    renderer.clear();
    for (let i = 0; i < samples; i++) {
      const slot = (i * 37) % samples;
      const r = Math.sqrt((slot + 0.5) / samples) * aperture;
      const a = slot * 2.39996;
      const dx = Math.cos(a) * r;
      const dy = Math.sin(a) * r;
      camera.position.copy(home).addScaledVector(right, dx).addScaledVector(up, dy);
      camera.updateMatrixWorld();
      camera.projectionMatrix.copy(base);
      camera.projectionMatrix.elements[8] -= (base.elements[0] * dx) / focus - ((halton(i, 5) - 0.5) * 2) / w;
      camera.projectionMatrix.elements[9] -= (base.elements[5] * dy) / focus - ((halton(i, 7) - 0.5) * 2) / h;
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
      made.sample(i, renderer);
      renderer.setRenderTarget(shot);
      renderer.clear();
      renderer.render(made.scene, camera);
      renderer.setRenderTarget(sum);
      const auto = renderer.autoClear;
      renderer.autoClear = false;
      add.render(renderer);
      renderer.autoClear = auto;
    }
    renderer.setRenderTarget(null);
    camera.position.copy(home);
    composer.render();
  };
  render.matte = () => {
    renderer.setRenderTarget(null);
    matte.render(renderer);
  };
  return render;
}
