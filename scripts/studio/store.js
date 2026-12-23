import * as THREE from "three";
import { COLORS, canvasTexture, plaster, rain, seeded, shoePlane, softDisc, wetGround } from "./common.js";

const DIR = "/assets-src/derived";
const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export async function buildStore(portrait) {
  const rand = seeded(11);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0f1d23");
  scene.fog = new THREE.Fog("#142a33", 10, 46);
  const camera = new THREE.PerspectiveCamera(portrait ? 56 : 38, 1, 0.05, 80);

  const mat = (color, roughness = 0.85, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const box = (w, h, d, x, y, z, material, parent = scene) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const metal = mat("#1b1917", 0.4, 0.7);
  const wood = mat("#3a2418", 0.7);
  const shutter = mat("#2a4d59", 0.8);

  scene.add(new THREE.HemisphereLight("#5d8797", "#1a1512", 0.9));
  const dusk = new THREE.DirectionalLight("#7fa7b5", 0.9);
  dusk.position.set(-6, 14, 12);
  scene.add(dusk);

  const wall = (color, x, w, h, stains) => {
    const t = plaster(color, rand, stains);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(w / 5, h / 5);
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 });
  };

  const facade = wall(COLORS.mitti, 0, 7.4, 6, 60);
  box(7.4, 6.2, 0.4, 0, 6.35, -0.2, facade);
  box(1, 3.3, 0.4, -3.2, 1.6, -0.2, facade);
  box(1, 3.3, 0.4, 3.2, 1.6, -0.2, facade);
  box(7.8, 0.22, 0.75, 0, 3.32, 0.1, mat("#c9b99f", 0.95));
  box(7.8, 0.3, 0.6, 0, 9.4, 0.1, mat("#c9b99f", 0.95));
  box(7.4, 0.14, 0.9, 0, 0.03, 0.45, mat("#57504a", 0.6));

  const lit = new THREE.MeshBasicMaterial({ color: new THREE.Color("#f2b11b").multiplyScalar(0.75) });
  const dark = new THREE.MeshStandardMaterial({ color: "#0c1a20", roughness: 0.2, metalness: 0.3 });
  const windowAt = (x, y, on, z = 0.02, w = 1, h = 1.7) => {
    box(w + 0.26, h + 0.26, 0.1, x, y, z, mat("#cbbca4", 0.9));
    box(w, h, 0.12, x, y, z + 0.01, on ? lit : dark);
    box(0.05, h, 0.16, x, y, z + 0.02, wood);
    box(w, 0.05, 0.16, x, y + h * 0.18, z + 0.02, wood);
    for (const s of [-1, 1]) {
      const p = box(w * 0.52, h, 0.05, x + s * (w * 0.78), y, z + 0.14, shutter);
      p.rotation.y = s * -0.35;
      for (let k = 0; k < 11; k++) box(w * 0.42, 0.03, 0.03, x + s * (w * 0.78), y - h * 0.42 + k * h * 0.084, z + 0.18, mat("#1f3e4a"));
    }
    box(w + 0.6, 0.1, 0.4, x, y - h / 2 - 0.16, z + 0.12, mat("#b9a98f", 0.95));
  };
  windowAt(-2.2, 5.5, true);
  windowAt(0, 5.5, false);
  windowAt(2.2, 5.5, false);
  windowAt(-2.2, 8, false);
  windowAt(0, 8, true);
  windowAt(2.2, 8, false);
  box(7, 0.08, 0.9, 0, 4.3, 0.45, mat("#6d655b", 0.9));
  for (let i = 0; i <= 34; i++) box(0.03, 0.62, 0.03, -3.4 + i * 0.2, 4.65, 0.86, metal);
  box(7, 0.05, 0.06, 0, 4.98, 0.86, metal);

  const neighbours = [
    [-6.7, 5.6, 7.4, "#7a6a55", 0], [-12.6, 6, 10.4, "#2c5563", 0.3], [-19, 6.4, 8, "#8a4a30", 0],
    [6.6, 5.4, 8.6, "#2c5563", 0], [12.4, 6, 6.6, "#a58b5c", 0.2], [19, 6.6, 10, "#6b3a28", 0],
  ];
  for (const [x, w, h, color, z] of neighbours) {
    box(w, h, 0.5, x, h / 2, z - 0.25, wall(color, x, w, h, 50));
    box(w + 0.2, 0.25, 0.7, x, h, z, mat("#8d8272", 0.95));
    box(w * 0.72, 2.5, 0.12, x, 1.3, z + 0.05, mat("#3a3f40", 0.5, 0.5));
    for (let k = 0; k < 16; k++) box(w * 0.72, 0.02, 0.16, x, 0.2 + k * 0.15, z + 0.06, mat("#23282a", 0.5, 0.5));
    const awning = box(w * 0.85, 0.05, 1.3, x, 2.95, z + 0.7, mat(rand() > 0.5 ? COLORS.haldi : COLORS.mitti, 0.8));
    awning.rotation.x = 0.25;
    for (let y = 4.4; y < h - 1; y += 2.4) for (const dx of [-0.27, 0.27]) windowAt(x + dx * w, y + 0.5, rand() > 0.55, z + 0.04, 0.8, 1.3);
  }

  const wire = new THREE.LineBasicMaterial({ color: "#0a0f11" });
  for (let i = 0; i < 11; i++) {
    const a = new THREE.Vector3(-16 + rand() * 4, 5.4 + rand() * 2.4, 1 + rand() * 1.5);
    const b = new THREE.Vector3(14 + rand() * 4, 5 + rand() * 3, 1 + rand() * 2);
    const mid = a.clone().lerp(b, 0.5);
    mid.y -= 0.8 + rand();
    scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(60)), wire));
  }

  await document.fonts.load("800 100px Panchang");
  const signTexture = canvasTexture(2048, 256, (g, w, h) => {
    g.fillStyle = COLORS.soot;
    g.fillRect(0, 0, w, h);
    g.font = "800 150px Panchang";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.letterSpacing = "26px";
    g.fillStyle = COLORS.haldi;
    g.fillText("KHAAK", w / 2, h / 2 + 8);
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.675), new THREE.MeshBasicMaterial({ map: signTexture, color: new THREE.Color(1.7, 1.7, 1.7) }));
  sign.position.set(0, 2.92, 0.13);
  scene.add(sign);
  box(5.5, 0.76, 0.2, 0, 2.92, 0.02, metal);

  const glass = new THREE.MeshPhysicalMaterial({ color: "#bcd3d6", transparent: true, opacity: 0.13, roughness: 0.05, metalness: 0.2, side: THREE.DoubleSide, depthWrite: false });
  const drops = canvasTexture(1024, 1024, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 1 + Math.pow(rand(), 4) * 8;
      const d = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
      d.addColorStop(0, "rgba(255,240,210,.85)");
      d.addColorStop(1, "rgba(232,223,208,.04)");
      g.fillStyle = d;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
      if (r > 5) {
        g.fillStyle = "rgba(232,223,208,.13)";
        g.fillRect(x - r * 0.35, y - 90 * rand() - 20, r * 0.7, 90);
      }
    }
  });
  const wet = new THREE.MeshBasicMaterial({ map: drops, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const pane = (w, h, x, y, z, parent) => {
    for (const [m, dz] of [[glass, 0], [wet, 0.01]]) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
      p.position.set(x, y, z + dz);
      parent.add(p);
    }
  };
  for (const s of [-1, 1]) {
    pane(1.85, 2.1, s * 1.72, 1.42, 0, scene);
    box(2.02, 0.34, 0.16, s * 1.72, 0.2, 0, metal);
    box(0.08, 2.5, 0.16, s * 0.74, 1.27, 0, metal);
    box(0.08, 2.5, 0.16, s * 2.68, 1.27, 0, metal);
    box(1.9, 0.06, 0.1, s * 1.72, 2.05, 0, metal);
  }
  const door = new THREE.Group();
  door.position.set(-0.69, 0, 0);
  scene.add(door);
  pane(1.3, 2.3, 0.69, 1.3, 0, door);
  box(0.07, 2.45, 0.07, 0.04, 1.27, 0, metal, door);
  box(0.07, 2.45, 0.07, 1.34, 1.27, 0, metal, door);
  box(1.36, 0.09, 0.07, 0.69, 2.46, 0, metal, door);
  box(1.36, 0.16, 0.07, 0.69, 0.13, 0, metal, door);
  box(0.035, 0.75, 0.05, 1.22, 1.2, 0.08, new THREE.MeshStandardMaterial({ color: "#c08a3a", roughness: 0.3, metalness: 0.9 }), door);

  const inner = wall("#b9a78c", 0, 6, 3.4, 8);
  box(0.2, 3.3, 8, -2.95, 1.65, -4.1, inner);
  box(0.2, 3.3, 8, 2.95, 1.65, -4.1, inner);
  box(6, 0.2, 8, 0, 3.3, -4.1, mat("#26211d", 0.9));
  box(1.1, 3.3, 0.2, -2.4, 1.65, -8, wall(COLORS.mitti, 0, 1, 3, 10));
  box(1.1, 3.3, 0.2, 2.4, 1.65, -8, wall(COLORS.mitti, 0, 1, 3, 10));
  box(6, 0.55, 0.2, 0, 3.05, -8, wall(COLORS.mitti, 0, 6, 1, 10));
  const outside = canvasTexture(1024, 768, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#3d6b7a");
    sky.addColorStop(0.7, "#24495a");
    sky.addColorStop(1, "#142a33");
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);
    g.filter = "blur(16px)";
    g.fillStyle = "rgba(15,29,35,.75)";
    for (let i = 0; i < 9; i++) g.fillRect(i * 130 - 20, 260 + rand() * 220, 110, 600);
    g.filter = "blur(7px)";
    for (let i = 0; i < 34; i++) {
      g.fillStyle = ["rgba(242,177,27,.6)", "rgba(232,223,208,.35)", "rgba(156,66,36,.65)"][Math.floor(rand() * 3)];
      g.beginPath();
      g.arc(rand() * w, 380 + rand() * 330, 9 + rand() * 24, 0, 7);
      g.fill();
    }
    g.filter = "none";
    for (let i = 0; i < 420; i++) {
      g.fillStyle = `rgba(232,223,208,${0.05 + rand() * 0.13})`;
      g.fillRect(rand() * w, rand() * h, 1.4, 20 + rand() * 90);
    }
  });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(4, 3), new THREE.MeshBasicMaterial({ map: outside }));
  back.position.set(0, 1.4, -8.05);
  scene.add(back);
  for (const x of [-0.95, 0.95]) box(0.06, 2.8, 0.1, x, 1.4, -7.95, metal);

  const shelfShoes = ["haldi", "mitti", "baarish", "kaajal"];
  for (const s of [-1, 1]) {
    for (let r = 0; r < 3; r++) {
      box(0.42, 0.05, 5.4, s * 2.65, 0.72 + r * 0.72, -4.2, wood);
      for (let k = 0; k < 6; k++) {
        const shoe = await shoePlane(`${DIR}/${shelfShoes[(k + r + (s > 0 ? 2 : 0)) % 4]}.png`, 0.62, 0.75);
        shoe.position.set(s * 2.6, 0.745 + r * 0.72 + shoe.userData.height * 0.45, -1.9 - k * 0.9);
        shoe.rotation.y = -s * Math.PI * 0.42;
        scene.add(shoe);
      }
      const strip = box(0.03, 0.02, 5.4, s * 2.48, 1.41 + r * 0.72, -4.2, new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.7, 0.8) }));
      strip.castShadow = false;
    }
    const glow = new THREE.PointLight("#ffc46a", 5, 5, 1.6);
    glow.position.set(s * 1.7, 2.4, -3.4);
    scene.add(glow);
  }
  const spill = new THREE.PointLight("#ffbe5c", 9, 11, 1.5);
  spill.position.set(0, 1.9, 2.6);
  scene.add(spill);
  const room = new THREE.PointLight("#ffd08a", 9, 8, 1.7);
  room.position.set(0, 2.9, -2);
  scene.add(room);

  const concrete = wall("#8f8577", 0, 4, 4, 0);
  box(1.35, 0.86, 0.75, 0, 0.43, -5, concrete);
  const spot = new THREE.SpotLight("#ffd9a0", 13, 7, 0.42, 0.7, 1.6);
  spot.position.set(0, 3.2, -4.4);
  spot.target.position.set(0, 0.9, -5);
  spot.castShadow = true;
  spot.shadow.mapSize.set(2048, 2048);
  scene.add(spot, spot.target);
  const cone = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 2.4),
    new THREE.MeshBasicMaterial({
      map: canvasTexture(512, 512, (g, w, h) => {
        g.filter = "blur(18px)";
        const l = g.createLinearGradient(0, 0, 0, h);
        l.addColorStop(0, "rgba(255,214,150,.5)");
        l.addColorStop(1, "rgba(255,214,150,0)");
        g.fillStyle = l;
        g.beginPath();
        g.moveTo(w * 0.46, 0);
        g.lineTo(w * 0.54, 0);
        g.lineTo(w * 0.85, h);
        g.lineTo(w * 0.15, h);
        g.fill();
      }),
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4,
    }),
  );
  cone.position.set(0, 2.05, -5.1);
  scene.add(cone);
  box(0.16, 0.2, 0.16, 0, 3.16, -4.9, metal);

  const hero = await shoePlane(`${DIR}/haldi.png`, 1.12, 0.8);
  hero.position.set(0, 0.86 + hero.userData.height / 2 - 0.028, -4.86);
  scene.add(hero);
  const contact = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.34), new THREE.MeshBasicMaterial({ map: softDisc("rgba(10,8,6,.95)"), transparent: true, depthWrite: false }));
  contact.rotation.x = -Math.PI / 2;
  contact.position.set(0, 0.866, -4.86);
  scene.add(contact);

  const bulb = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 2.2, 1) });
  for (const [x, y, z] of [[-1.2, 2.55, -2.4], [1.2, 2.55, -2.4], [-1.2, 2.55, -6.4], [1.2, 2.55, -6.4]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 20), bulb);
    b.position.set(x, y, z);
    scene.add(b);
    box(0.012, 0.7, 0.012, x, y + 0.4, z, metal);
  }
  for (const [x, y, z] of [[-9.8, 4.4, 2.4], [9.4, 4.4, 2.4]]) {
    box(0.1, 4.4, 0.1, x, 2.2, z, metal);
    box(0.9, 0.07, 0.07, x + 0.4, 4.4, z, metal);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.14, 20, 20), bulb);
    b.position.set(x + 0.8, y - 0.1, z);
    scene.add(b);
    const l = new THREE.PointLight("#ffbe5c", 26, 14, 1.6);
    l.position.copy(b.position);
    scene.add(l);
  }

  const ground = wetGround(90, { uInside: 0, uPuddle: 0.46 });
  ground.position.y = 0;
  scene.add(ground);
  const drizzle = rain(5200, { x: [-11, 11], h: 9, z: [0.95, 13] }, rand, 0.4);
  scene.add(drizzle);

  const look = new THREE.Vector3();
  const update = (p) => {
    const time = p * 6;
    const travel = p * 0.72 + smooth(0, 1, p) * 0.28;
    const z = THREE.MathUtils.lerp(portrait ? 13.4 : 11.8, -2.55, travel);
    const settle = smooth(0.62, 1, p);
    camera.position.set((1 - smooth(0, 0.6, p)) * -1.1 + Math.sin(p * 19) * 0.012, THREE.MathUtils.lerp(1.5, 1.28, settle) + Math.sin(p * 38) * 0.012, z);
    look.set(0, THREE.MathUtils.lerp(portrait ? 2.5 : 2.15, 1.12, smooth(0.1, 0.8, p)), -5);
    camera.lookAt(look);
    door.rotation.y = smooth(0.34, 0.66, p) * 1.62;
    drizzle.userData.update(time, z);
    drizzle.visible = z > -0.4;
    ground.material.uniforms.uTime.value = time;
  };
  return { scene, camera, update, bloom: 0.3 };
}
