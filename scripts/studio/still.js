import * as THREE from "three";
import { COLORS, canvasTexture, rain, seeded, shoePlane, softDisc, wetGround } from "./common.js";

const DIR = "/assets-src/derived";

const MOODS = {
  dusk: ["#27505f", "#a9664a", "#e0a558"],
  storm: ["#1b3742", "#34606e", "#7d9aa0"],
  night: ["#0c181d", "#1f3e4a", "#74452e"],
  dawn: ["#6f8c8f", "#cdb18e", "#e8cf9f"],
};

const lamp = (g, x, y, r, color, a = 0.85) => {
  const d = g.createRadialGradient(x, y, 0, x, y, r);
  d.addColorStop(0, color);
  d.addColorStop(0.72, color);
  d.addColorStop(1, "rgba(0,0,0,0)");
  g.globalAlpha = a;
  g.fillStyle = d;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
  g.globalAlpha = 1;
};

const PLACES = {
  mumbai(g, w, h, rand) {
    g.fillStyle = "rgba(12,24,29,.72)";
    for (let i = 0; i < 26; i++) g.fillRect(i * w / 24, h * (0.42 + rand() * 0.22), w / 30, h);
    for (let i = 0; i < 30; i++) {
      const t = i / 29;
      lamp(g, w * (0.04 + t * 0.92), h * (0.9 - Math.sin(t * Math.PI * 0.8) * 0.2), 9 + t * 22, i % 5 ? COLORS.haldi : COLORS.dust);
    }
  },
  delhi(g, w, h, rand) {
    g.fillStyle = "rgba(30,18,14,.72)";
    g.beginPath();
    g.rect(w * 0.3, h * 0.24, w * 0.4, h);
    g.rect(w * 0.27, h * 0.2, w * 0.46, h * 0.05);
    g.moveTo(w * 0.42, h);
    g.lineTo(w * 0.42, h * 0.55);
    g.arc(w * 0.5, h * 0.55, w * 0.08, Math.PI, 0);
    g.lineTo(w * 0.58, h);
    g.fill("evenodd");
    for (const x of [0.12, 0.88]) {
      g.beginPath();
      g.arc(w * x, h * 0.6, w * 0.07, Math.PI, 0);
      g.fill();
      g.fillRect(w * (x - 0.08), h * 0.6, w * 0.16, h);
    }
    for (let i = 0; i < 22; i++) lamp(g, rand() * w, h * (0.7 + rand() * 0.22), 9 + rand() * 24, rand() > 0.35 ? COLORS.haldi : COLORS.mitti);
  },
  bengaluru(g, w, h, rand) {
    g.fillStyle = "rgba(14,30,32,.78)";
    g.fillRect(0, h * 0.34, w, h * 0.09);
    for (let i = 0; i < 5; i++) g.fillRect(w * (0.06 + i * 0.22), h * 0.36, w * 0.045, h);
    g.fillStyle = "rgba(232,223,208,.6)";
    for (let i = 0; i < 13; i++) g.fillRect(w * (0.2 + i * 0.047), h * 0.285, w * 0.034, h * 0.032);
    g.fillStyle = "rgba(16,38,36,.6)";
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      g.arc(rand() * w, h * (0.62 + rand() * 0.12), 40 + rand() * 60, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 24; i++) lamp(g, rand() * w, h * (0.74 + rand() * 0.18), 8 + rand() * 22, [COLORS.mitti, COLORS.dust, COLORS.haldi][i % 3]);
  },
  kolkata(g, w, h, rand) {
    g.strokeStyle = "rgba(14,24,28,.85)";
    g.lineWidth = 15;
    const top = (x) => h * (0.62 - 0.36 * Math.exp(-Math.pow((x - 0.22) / 0.13, 2)) - 0.36 * Math.exp(-Math.pow((x - 0.78) / 0.13, 2)));
    g.beginPath();
    for (let i = 0; i <= 60; i++) g.lineTo((i / 60) * w, top(i / 60));
    g.stroke();
    g.fillStyle = "rgba(14,24,28,.85)";
    g.fillRect(0, h * 0.66, w, h * 0.035);
    g.lineWidth = 7;
    for (let i = 0; i < 24; i++) {
      g.beginPath();
      g.moveTo((i / 24) * w, h * 0.67);
      g.lineTo((i / 24) * w, top(i / 24));
      g.lineTo(((i + 1) / 24) * w, h * 0.67);
      g.stroke();
    }
    for (let i = 0; i < 24; i++) lamp(g, rand() * w, h * (0.72 + rand() * 0.2), 9 + rand() * 24, rand() > 0.3 ? COLORS.haldi : COLORS.dust);
  },
  rooftop(g, w, h, rand) {
    g.fillStyle = "rgba(20,30,34,.7)";
    for (let i = 0; i < 15; i++) g.fillRect(i * w / 14, h * (0.6 + rand() * 0.18), w / 16, h);
    g.lineWidth = 5;
    g.strokeStyle = "rgba(20,19,17,.6)";
    g.beginPath();
    g.moveTo(0, h * 0.35);
    g.quadraticCurveTo(w / 2, h * 0.5, w, h * 0.32);
    g.stroke();
    [COLORS.haldi, COLORS.mitti, COLORS.dust, COLORS.baarish, COLORS.haldi].forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(w * (0.12 + i * 0.16), h * 0.41, w * 0.1, h * 0.2);
    });
  },
  chai(g, w, h) {
    g.fillStyle = "rgba(60,28,16,.85)";
    g.fillRect(w * 0.08, h * 0.3, w * 0.84, h);
    for (let i = 0; i < 9; i++) {
      g.fillStyle = i % 2 ? COLORS.haldi : COLORS.mitti;
      g.fillRect(w * (0.05 + i * 0.1), h * 0.26, w * 0.1, h * 0.13);
    }
    for (let i = 0; i < 6; i++) lamp(g, w * (0.16 + i * 0.135), h * 0.5, 34, "#ffd98a", 1);
    for (let i = 0; i < 14; i++) {
      g.fillStyle = "rgba(232,223,208,.5)";
      g.fillRect(w * (0.14 + i * 0.052), h * (0.7 - (i % 3) * 0.02), w * 0.026, h * 0.06);
    }
  },
  metro(g, w, h) {
    g.fillStyle = "rgba(20,19,17,.55)";
    g.fillRect(0, 0, w, h * 0.3);
    g.fillStyle = COLORS.dust;
    for (let i = 0; i < 5; i++) g.fillRect(w * (0.04 + i * 0.2), h * 0.24, w * 0.14, h * 0.025);
    g.fillStyle = "rgba(200,190,170,.85)";
    g.fillRect(0, h * 0.42, w, h * 0.34);
    g.fillStyle = COLORS.haldi;
    g.fillRect(0, h * 0.7, w, h * 0.03);
    g.fillStyle = "rgba(20,40,48,.95)";
    for (let i = 0; i < 6; i++) g.fillRect(w * (0.02 + i * 0.17), h * 0.47, w * 0.12, h * 0.16);
  },
  beach(g, w, h, rand) {
    g.fillStyle = "rgba(31,62,74,.9)";
    g.fillRect(0, h * 0.62, w, h);
    g.fillStyle = "rgba(232,223,208,.55)";
    for (let i = 0; i < 6; i++) g.fillRect(w * rand() * 0.4, h * (0.66 + i * 0.045), w * (0.3 + rand() * 0.5), h * 0.01);
    lamp(g, w * 0.68, h * 0.5, 74, COLORS.haldi, 0.95);
  },
  corridor(g, w, h) {
    g.fillStyle = "rgba(156,66,36,.55)";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 5; i++) {
      const x = w * (0.1 + i * 0.2);
      g.fillStyle = "rgba(232,223,208,.8)";
      g.beginPath();
      g.arc(x, h * 0.5, w * 0.06, Math.PI, 0);
      g.lineTo(x + w * 0.06, h * 0.9);
      g.lineTo(x - w * 0.06, h * 0.9);
      g.fill();
    }
  },
};

export async function buildStill(cfg) {
  const rand = seeded(cfg.seed);
  const scene = new THREE.Scene();
  const mood = MOODS[cfg.mood];
  scene.background = new THREE.Color(mood[0]);
  const camera = new THREE.PerspectiveCamera(cfg.fov ?? 30, 1, 0.02, 60);
  const [cx, cy, cz] = cfg.camera;
  camera.position.set(cx, cy, cz);
  camera.lookAt(...(cfg.look ?? [0, 0.22, 0]));
  camera.rotateZ(cfg.roll ?? 0);

  const backdrop = canvasTexture(1600, 1000, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    mood.forEach((c, i) => sky.addColorStop(i * 0.42, c));
    sky.addColorStop(1, mood[0]);
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    const layer = document.createElement("canvas");
    layer.width = w;
    layer.height = h;
    PLACES[cfg.place](layer.getContext("2d"), w, h, rand);
    g.filter = `blur(${cfg.blur ?? 9}px)`;
    g.drawImage(layer, 0, 0);
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(13, 8.1), new THREE.MeshBasicMaterial({ map: backdrop, color: new THREE.Color(1.15, 1.15, 1.15) }));
  back.position.set(cfg.shift ?? 0, 2.1, -8);
  scene.add(back);

  const ground = wetGround(40, { uPuddle: cfg.puddle ?? 0.4, uGlow: new THREE.Color(mood[1]), uTime: cfg.seed * 0.37, uRings: 0.7 });
  scene.add(ground);

  for (const s of cfg.shoes) {
    const shoe = await shoePlane(`${DIR}/${s.id}.png`, s.width ?? 1.1, s.light ?? 0.92);
    if (cfg.tint) shoe.material.color.multiply(new THREE.Color(...cfg.tint));
    shoe.position.set(s.x ?? 0, shoe.userData.height / 2 - (s.sink ?? 0.02), s.z ?? 0);
    shoe.scale.x = s.flip ? -1 : 1;
    scene.add(shoe);
    const shade = new THREE.Mesh(new THREE.PlaneGeometry((s.width ?? 1.1) * 1.15, 0.3), new THREE.MeshBasicMaterial({ map: softDisc("rgba(8,7,6,.9)"), transparent: true, depthWrite: false }));
    shade.rotation.x = -Math.PI / 2;
    shade.position.set(s.x ?? 0, 0.004, s.z ?? 0);
    scene.add(shade);
  }

  const drizzle = rain(cfg.rain ?? 900, { x: [-3, 3], h: 3, z: [-5, 1.6] }, rand, 0.42, 0.2);
  drizzle.userData.update(cfg.seed);
  scene.add(drizzle);

  const dot = softDisc("rgba(255,255,255,1)", "rgba(255,255,255,0)");
  for (let i = 0; i < 110; i++) {
    const shoe = cfg.shoes[0];
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: dot, color: COLORS.dust, transparent: true, opacity: 0.35 + rand() * 0.5, depthWrite: false }));
    const spread = (shoe.width ?? 1.1) * 0.56;
    m.position.set((shoe.x ?? 0) + (rand() * 2 - 1) * spread, Math.pow(rand(), 3) * 0.16, 0.06 + rand() * 0.18);
    m.scale.setScalar(0.004 + rand() * 0.008);
    scene.add(m);
  }
  return { scene, camera, update: () => {}, bloom: 0.2 };
}
