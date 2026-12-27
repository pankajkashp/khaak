import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { buildStore } from "./store.js";
import { progressive } from "./progressive.js";
import { buildCity } from "./cities.js";
import { buildStill } from "./still.js";

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.shadowMap.enabled = true;
document.body.append(renderer.domElement);
let current = null;

async function open(build, w, h, exposure) {
  const made = await build;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.setSize(w, h);
  renderer.toneMappingExposure = exposure;
  made.camera.aspect = w / h;
  made.camera.updateProjectionMatrix();
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(made.scene, made.camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), made.bloom, 0.6, 1));
  composer.addPass(new OutputPass());
  current = { ...made, composer };
}

async function openStore(w, h, samples) {
  const made = await buildStore(h > w);
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  made.camera.aspect = w / h;
  current = { render: progressive(renderer, made, w, h, samples) };
}

async function openCity(id, w, h, samples, near = false) {
  const made = await buildCity(id, h > w);
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  made.camera.aspect = w / h;
  made.camera.layers.set(near ? 1 : 0);
  if (near) made.scene.background = null;
  current = { render: progressive(renderer, made, w, h, samples, near) };
}

window.studio = {
  city: openCity,
  matte() {
    current.render.matte();
    return renderer.domElement.toDataURL("image/png");
  },
  store: openStore,
  still: (cfg, w, h) => open(buildStill(cfg), w, h, 1.05),
  frame(p) {
    if (current.render) current.render(p);
    else {
      current.update(p);
      current.composer.render();
    }
    return renderer.domElement.toDataURL("image/jpeg", 0.97);
  },
};
window.ready = true;
