import * as THREE from "three";
import { canvasTexture, seeded, softDisc } from "./common.js";
import { halton } from "./progressive.js";
import { hdr, lerp, makeKit, SHOES, smooth } from "./kit.js";
import { mirrorFloor, stoneMaterial, tileMaterial } from "./surfaces.js";

const HALF = 2.9;
const PLINTH_Z = -3.6;

export async function buildStore(portrait) {
  const rand = seeded(29);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#16303a");
  scene.fog = new THREE.FogExp2("#24505f", 0.026);
  const camera = new THREE.PerspectiveCamera(portrait ? 54 : 36, 1, 0.05, 60);

  const { add, box, tube, plain, glowing, light, metal, brass, timber, paleWood, tealWood, walls, ledge, concrete, shoe, foliage, pot, casement, pendant, kurta, saree, person, bicycle, haze, shadowed, steel } = await makeKit(scene, rand);

  await document.fonts.load("800 100px Panchang");

  box(HALF * 2 + 0.6, 5.2, 0.4, 0, 6.5, -0.25, walls.mitti);
  for (const s of [-1, 1]) {
    box(0.42, 4, 0.5, s * (HALF - 0.1), 2, -0.2, walls.mitti);
    box(0.34, 3.05, 0.12, s * (HALF - 0.24), 1.52, 0.08, ledge);
    box(0.44, 0.16, 0.2, s * (HALF - 0.24), 3.1, 0.1, ledge);
  }
  box(HALF * 2 + 0.2, 0.14, 0.62, 0, 4.12, 0.12, ledge);
  box(HALF * 2 + 0.2, 0.08, 0.5, 0, 4.23, 0.08, ledge);

  const sign = canvasTexture(2048, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.font = "800 176px Panchang";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.letterSpacing = "34px";
    g.fillStyle = "#fff";
    g.fillText("KHAAK", w / 2 + 17, h / 2 + 10);
  });
  box(5.1, 0.74, 0.16, 0, 3.66, 0.06, timber);
  for (const y of [3.27, 4.05]) box(5.2, 0.06, 0.22, 0, y, 0.08, brass);
  for (let i = 0; i < 4; i++) {
    const front = i === 3;
    const k = front ? 1.25 : 0.14;
    light(new THREE.PlaneGeometry(4.6, 0.575), new THREE.MeshBasicMaterial({ map: sign, transparent: true, alphaTest: 0.4, color: hdr("#ffcf7a", k) }), 0, 3.665, 0.15 + i * 0.012);
  }
  light(new THREE.PlaneGeometry(5, 1.5), new THREE.MeshBasicMaterial({ map: softDisc("rgba(255,176,60,.16)"), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 0, 3.66, 0.146);

  const cloth = canvasTexture(1040, 256, (g, w, h) => {
    for (let i = 0; i < 26; i++) {
      g.fillStyle = i % 2 ? "#dccfb8" : "#c98f1c";
      g.fillRect((i * w) / 26, 0, w / 26 + 1, h);
    }
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(40,30,20,${rand() * 0.12})`;
      g.fillRect(rand() * w, 0, 3 + rand() * 20, h);
    }
  });
  const clothMaterial = new THREE.MeshStandardMaterial({ map: cloth, side: THREE.DoubleSide, roughness: 0.85, emissive: "#ffffff", emissiveMap: cloth, emissiveIntensity: 0.09 });
  const slope = new THREE.PlaneGeometry(5.2, 1.12, 78, 10);
  const sp = slope.attributes.position;
  for (let i = 0; i < sp.count; i++) sp.setZ(i, Math.cos(sp.getX(i) * Math.PI * 5) * 0.012 - Math.sin((sp.getY(i) / 1.12 + 0.5) * Math.PI) * 0.05);
  slope.computeVertexNormals();
  add(slope, clothMaterial, 0, 2.98, 0.62).rotation.x = -1.12;
  const valance = new THREE.Shape();
  valance.moveTo(-2.6, 0);
  valance.lineTo(-2.6, -0.16);
  for (let i = 0; i < 26; i++) valance.absarc(-2.6 + (i + 0.5) * 0.2, -0.16, 0.1, Math.PI, 0, false);
  valance.lineTo(2.6, 0);
  const drop = new THREE.ShapeGeometry(valance, 10);
  const dv = drop.attributes.uv;
  const dp = drop.attributes.position;
  for (let i = 0; i < dv.count; i++) dv.setXY(i, dp.getX(i) / 5.2 + 0.5, dp.getY(i) + 0.5);
  add(drop, clothMaterial, 0, 2.735, 1.125);
  tube([[-2.6, 2.73, 1.12], [0, 2.73, 1.12], [2.6, 2.73, 1.12]], 0.014, metal);
  for (const s of [-1, 1]) tube([[s * 2.58, 2.2, 0.05], [s * 2.58, 2.45, 0.6], [s * 2.58, 2.72, 1.11]], 0.012, metal);

  const frontWindow = (x, y, w, h, lit) => {
    const g = new THREE.Group();
    g.position.set(x, y, -0.02);
    scene.add(g);
    casement(g, w, h, lit);
  };
  frontWindow(0, 5.55, 1.15, 1.9, 0.85);
  frontWindow(-1.9, 5.6, 0.8, 1.5, 0);
  frontWindow(1.9, 5.6, 0.8, 1.5, 0.35);
  frontWindow(0, 7.8, 0.9, 1.3, 0);
  frontWindow(-1.9, 7.8, 0.8, 1.3, 0.6);
  for (let i = 0; i <= 44; i++) add(new THREE.CylinderGeometry(0.011, 0.011, 0.72, 6), metal, -2.6 + (i * 5.2) / 44, 4.63, 0.4);
  for (const y of [4.3, 4.99]) box(5.24, 0.035, 0.045, 0, y, 0.4, metal);
  for (const [x, k] of [[-2.2, 1], [-1.75, 0.8], [1.5, 0.9], [2.25, 1.1]]) pot(x, 0.24, k, 4.27);
  foliage(-2.1, 4.35, 0.46, 210, 0.36, 0.85, 0.12);
  foliage(2.05, 4.35, 0.46, 170, 0.3, 0.6, 0.12);

  const glass = new THREE.MeshStandardMaterial({ color: "#9fc0c8", transparent: true, opacity: 0.07, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  const beads = canvasTexture(1024, 1024, (g, w, h) => {
    for (let i = 0; i < 2600; i++) {
      const r = 0.6 + Math.pow(rand(), 5) * 4.2;
      const x = rand() * w;
      const y = rand() * h;
      const d = g.createRadialGradient(x, y + r * 0.35, 0, x, y, r);
      d.addColorStop(0, "rgba(255,226,170,.75)");
      d.addColorStop(0.65, "rgba(160,120,70,.3)");
      d.addColorStop(1, "rgba(20,30,36,.35)");
      g.fillStyle = d;
      g.beginPath();
      g.ellipse(x, y, r * 0.85, r, 0, 0, 7);
      g.fill();
      if (r > 3.2) {
        const t = g.createLinearGradient(0, y - 130, 0, y);
        t.addColorStop(0, "rgba(255,226,170,0)");
        t.addColorStop(1, "rgba(255,226,170,.16)");
        g.fillStyle = t;
        g.fillRect(x - r * 0.4, y - 130, r * 0.8, 130);
      }
    }
  });
  const beadMaterial = new THREE.MeshBasicMaterial({ map: beads, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const pane = (w, h, x, y, z, parent = scene) => {
    light(new THREE.PlaneGeometry(w, h), glass, x, y, z, parent);
    light(new THREE.PlaneGeometry(w, h), beadMaterial, x, y, z + 0.006, parent);
  };
  for (const s of [-1, 1]) {
    box(1.62, 0.5, 0.1, s * 1.72, 0.29, 0, tealWood);
    for (const x of [1.36, 2.08]) {
      box(0.6, 0.3, 0.03, s * x, 0.3, 0.06, timber);
      box(0.5, 0.2, 0.03, s * x, 0.3, 0.075, tealWood);
    }
    box(1.7, 0.07, 0.18, s * 1.72, 0.57, 0.03, timber);
    box(0.1, 2.75, 0.14, s * 0.89, 1.38, 0, tealWood);
    box(0.1, 2.75, 0.14, s * 2.53, 1.38, 0, tealWood);
    box(1.62, 0.06, 0.09, s * 1.72, 2.3, 0, tealWood);
    pane(1.56, 1.68, s * 1.72, 1.44, 0);
    pane(1.56, 0.36, s * 1.72, 2.52, 0);
    for (let k = 1; k < 4; k++) box(0.04, 0.4, 0.06, s * 1.72 - 0.78 + k * 0.39, 2.51, 0, tealWood);
    box(1.6, 0.05, 0.62, s * 1.72, 0.6, -0.36, paleWood);
    const stand = [[-0.4, 0.14, 0], [0.36, 0.34, 1]];
    for (const [dx, h, n] of stand) {
      box(0.46, h, 0.26, s * 1.72 + dx, 0.625 + h / 2, -0.38, n ? walls.lime : concrete);
      shoe(SHOES[(s > 0 ? 0 : 2) + n], 0.42, s * 1.72 + dx, 0.625 + h, -0.36, 0.95, s > 0);
    }
  }
  box(5.3, 0.1, 0.16, 0, 2.76, 0, tealWood);
  box(1.72, 0.08, 0.14, 0, 2.36, 0, tealWood);
  pane(1.66, 0.3, 0, 2.55, 0);
  const doors = [-1, 1].map((s) => {
    const g = new THREE.Group();
    g.position.set(s * 0.83, 0, 0);
    scene.add(g);
    const w = 0.82;
    pane(w - 0.1, 1.72, (-s * w) / 2, 1.4, 0, g);
    box(w - 0.1, 0.42, 0.045, (-s * w) / 2, 0.29, 0, tealWood, g);
    for (const x of [0.035, w - 0.035]) box(0.075, 2.26, 0.06, -s * x, 1.18, 0, tealWood, g);
    for (const y of [0.1, 0.52, 2.27]) box(w, 0.08, 0.06, (-s * w) / 2, y, 0, tealWood, g);
    for (const z of [0.07, -0.07]) add(new THREE.CylinderGeometry(0.014, 0.014, 0.42, 12), brass, -s * (w - 0.04), 1.15, z, g);
    return g;
  });

  const inside = new THREE.PlaneGeometry(6, 6.2);
  inside.attributes.uv.array.forEach((v, i, a) => (a[i] = v * (i % 2 ? 6.2 : 6) * 0.9));
  const tiles = add(inside, tileMaterial({ field: "#b9aa90", dark: "#1f3e4a", accent: "#9c4224" }), 0, 0.004, -3.1);
  tiles.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) box(0.2, 3.3, 6.2, s * 2.85, 1.65, -3.2, walls.clean);
  box(6, 0.2, 6.2, 0, 3.2, -3.2, timber);
  for (let i = 0; i < 7; i++) box(5.6, 0.16, 0.13, 0, 3.04, -0.7 - i * 0.85, timber);

  const wallShape = new THREE.Shape();
  wallShape.moveTo(-3, 0);
  wallShape.lineTo(3, 0);
  wallShape.lineTo(3, 3.3);
  wallShape.lineTo(-3, 3.3);
  const arch = (w, y0, y1, lobes) => {
    const p = new THREE.Path();
    const r = w / 2;
    p.moveTo(-r, y0);
    p.lineTo(r, y0);
    p.lineTo(r, y1);
    const points = [];
    for (let i = 0; i <= lobes * 12; i++) {
      const t = i / (lobes * 12);
      const a = t * Math.PI;
      const bump = Math.abs(Math.sin(t * Math.PI * lobes)) * 0.055 * w;
      const peak = Math.exp(-Math.pow((t - 0.5) * 9, 2)) * 0.1 * w;
      points.push(new THREE.Vector2(Math.cos(a) * (r - 0.055 * w + bump), y1 + Math.sin(a) * (r * 0.92 - 0.055 * w + bump) + peak));
    }
    points.forEach((q) => p.lineTo(q.x, q.y));
    p.lineTo(-r, y0);
    return p;
  };
  wallShape.holes.push(arch(1.7, 0.02, 1.65, 7));
  const niches = [];
  for (const s of [-1, 1]) for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
    const x = s * (1.3 + c * 0.72);
    const y = 0.6 + r * 0.66;
    niches.push([x, y]);
    const q = new THREE.Path();
    q.moveTo(x - 0.29, y);
    q.lineTo(x + 0.29, y);
    q.lineTo(x + 0.29, y + 0.4);
    q.lineTo(x - 0.29, y + 0.4);
    wallShape.holes.push(q);
  }
  const back = new THREE.ExtrudeGeometry(wallShape, { depth: 0.22, bevelEnabled: false });
  back.attributes.uv.array.forEach((v, i, a) => (a[i] = v / 2));
  add(back, walls.deep, 0, 0, -6);
  box(1.9, 3, 0.1, 0, 1.4, -6.35, walls.lime);
  const strip = glowing("#ffbf66", 5);
  niches.forEach(([x, y], i) => {
    box(0.66, 0.5, 0.04, x, y + 0.2, -6.04, walls.clean);
    box(0.62, 0.03, 0.3, x, y - 0.012, -5.9, paleWood);
    light(new THREE.BoxGeometry(0.5, 0.012, 0.012), strip, x, y + 0.388, -5.82);
    shoe(SHOES[(i * 3 + (i > 5 ? 1 : 0)) % 4], 0.42, x, y + 0.004, -5.88, 0.8, x > 0);
  });
  const cartons = [walls.dust, plain("#b98a2e", 0.9), plain("#8c3f24", 0.9), plain("#27505d", 0.9), plain("#cbbda4", 0.9)];
  for (const s of [-1, 1]) {
    for (let r = 0; r < 4; r++) {
      box(0.4, 0.045, 4.6, s * 2.55, 0.5 + r * 0.62, -3.1, paleWood);
      light(new THREE.BoxGeometry(0.012, 0.012, 4.5), glowing("#ffb95e", 2.4), s * 2.37, 0.47 + r * 0.62, -3.1);
      for (let z = -1; z > -5.2; z -= 0.4) {
        const n = 1 + Math.floor(rand() * 3.4);
        for (let k = 0; k < n; k++) box(0.3, 0.125, 0.34, s * 2.55, 0.59 + r * 0.62 + k * 0.128, z + (rand() - 0.5) * 0.02, cartons[Math.floor(rand() * 5)]).rotation.y = (rand() - 0.5) * 0.08;
      }
    }
    for (const z of [-0.85, -3.1, -5.35]) box(0.06, 2.6, 0.06, s * 2.36, 1.3, z, metal);
  }
  for (const x of [-1.35, 1.35]) for (const z of [-1.5, -3.6]) pendant(x, 2.35, z, 3.1);

  box(0.62, 0.92, 0.36, 0, 0.46, PLINTH_Z, concrete, scene, 1.1);
  box(0.74, 0.06, 0.48, 0, 0.03, PLINTH_Z, metal);
  const hero = shoe("haldi", 0.46, 0, 0.92, PLINTH_Z + 0.03, 1);

  const slabs = new THREE.PlaneGeometry(9, 18);
  slabs.attributes.uv.array.forEach((v, i, a) => (a[i] = v * (i % 2 ? 18 : 9) * 0.42));
  const street = add(slabs, stoneMaterial("#6e675e"), 0, 0, 9);
  street.rotation.x = -Math.PI / 2;
  box(5.3, 0.05, 0.5, 0, 0.012, 0.12, ledge);
  for (const s of [-1, 1]) {
    pot(s * 2.32, 0.62, 1.35);
    pot(s * 1.95, 0.5, 0.95, 0, plain("#c9b99c", 0.9));
    pot(s * 2.5, 1.12, 1, 0, plain("#2c5866", 0.6));
  }

  const lane = [
    [-1, 1.9, 3.4, 7.4, "haldi", 0], [-1, 5.35, 3.5, 9, "baarish", 0.14], [-1, 8.9, 3.6, 7, "dust", -0.06], [-1, 12.6, 3.8, 9, "mitti", 0.1],
    [1, 1.75, 3.1, 8.6, "baarish", 0.06], [1, 5.1, 3.6, 7.2, "dust", -0.05], [1, 8.8, 3.8, 9, "haldi", 0.12], [1, 12.6, 3.8, 7.6, "baarish", 0],
  ];
  const ribbed = plain("#3d484a", 0.45, 0.55);
  for (const [s, z, len, h, color, inset] of lane) {
    const face = s * (HALF + inset);
    box(1, h, len, face + s * 0.5, h / 2, z, walls[color]);
    box(0.5, 0.1, len, face - s * 0.02, 3.05 + inset, z, ledge);
    box(0.24, 0.1, len + 0.06, face, h - 1, z, ledge);
    box(0.16, 0.34, len, face, 0.17, z, ledge);
    const out = new THREE.Group();
    out.position.set(face - s * 0.02, 0, z);
    out.rotation.y = (-s * Math.PI) / 2;
    scene.add(out);
    const upper = new THREE.Group();
    upper.position.set(-0.75, 4.6, 0);
    out.add(upper);
    casement(upper, 0.8, 1.4, rand() > 0.35 ? 0.35 + rand() * 0.5 : 0);
    const second = new THREE.Group();
    second.position.set(0.85, 4.6, 0);
    out.add(second);
    casement(second, 0.8, 1.4, rand() > 0.6 ? 0.5 : 0);
    if (color === "dust" || color === "baarish") {
      box(1.9, 2.3, 0.05, -0.3, 1.45, 0, ribbed, out);
      for (let k = 0; k < 30; k++) box(1.86, 0.03, 0.05, -0.3, 0.36 + k * 0.076, 0.025, ribbed, out);
      for (const x of [-1.29, 0.69]) box(0.1, 2.45, 0.09, x, 1.45, 0.03, ledge, out);
    } else {
      box(1.15, 2.3, 0.06, -0.35, 1.4, 0, timber, out);
      for (const x of [-0.65, -0.05]) for (const y of [0.75, 1.5, 2.2]) box(0.42, 0.55, 0.05, x, y, 0.03, tealWood, out);
      box(1.4, 0.1, 0.12, -0.35, 2.62, 0.02, ledge, out);
      const low = new THREE.Group();
      low.position.set(0.95, 1.7, 0);
      out.add(low);
      casement(low, 0.6, 0.9, 0.55);
    }
    tube([[len / 2 - 0.15, 0.2, 0.08], [len / 2 - 0.15, 3, 0.08], [len / 2 - 0.15, h - 0.4, 0.08]], 0.035, metal, out, 8);
    box(0.3, 0.42, 0.16, 1.4, 2.35, 0.08, plain("#59666a", 0.6, 0.3), out);
  }
  const wire = plain("#0d0f10", 0.7);
  for (let i = 0; i < 12; i++) {
    const z0 = 0.8 + rand() * 9;
    const z1 = z0 + (rand() - 0.5) * 5;
    const y0 = 3.9 + rand() * 1.8;
    const y1 = 3.9 + rand() * 1.8;
    tube([[-3, y0, z0], [0, Math.min(y0, y1) - 0.15 - rand() * 0.35, (z0 + z1) / 2], [3, y1, z1]], 0.007 + rand() * 0.006, wire);
  }
  const bulb = glowing("#ffc06a", 6);
  const strands = [[2.3, 4.75], [4.7, 4.15], [7.2, 3.95]];
  for (const [z, y] of strands) {
    const sag = (t) => y - Math.sin(t * Math.PI) * 0.5;
    tube(Array.from({ length: 9 }, (_, i) => [-2.95 + (i / 8) * 5.9, sag(i / 8) + 0.05, z]), 0.006, wire);
    for (let i = 1; i < 14; i++) light(new THREE.SphereGeometry(0.032, 12, 10), bulb, -2.95 + (i / 14) * 5.9, sag(i / 14), z);
    const g = new THREE.PointLight("#ffb866", 1.3, 6, 1.7);
    g.position.set(0, y - 0.55, z);
    scene.add(g);
  }

  const lampAt = (s, z) => {
    tube([[s * 2.88, 2.75, z], [s * 2.6, 2.95, z], [s * 2.38, 2.82, z]], 0.014, metal);
    pendant(s * 2.38, 2.58, z, 2.8, 7);
    const l = new THREE.PointLight("#ffb566", 3, 6.5, 1.7);
    l.position.set(s * 2.3, 2.45, z);
    scene.add(l);
  };
  lampAt(-1, 3.6);
  lampAt(1, 7.4);
  lampAt(-1, 8.6);

  const cart = new THREE.Group();
  cart.position.set(2.12, 0, 4.1);
  cart.rotation.y = -0.24;
  scene.add(cart);
  box(1.1, 0.62, 0.7, 0, 0.55, 0, tealWood, cart);
  box(1.24, 0.05, 0.84, 0, 0.89, 0, paleWood, cart);
  for (const x of [-0.36, 0, 0.36]) box(0.3, 0.42, 0.02, x, 0.55, 0.36, walls.lime, cart);
  for (const x of [-0.56, 0.56]) for (const z of [-0.36, 0.36]) box(0.035, 2, 0.035, x, 1.05, z, metal, cart);
  const tarp = new THREE.PlaneGeometry(1.75, 1.35, 20, 12);
  const tp = tarp.attributes.position;
  for (let i = 0; i < tp.count; i++) tp.setZ(i, -Math.pow(Math.abs(tp.getX(i)) / 0.87, 2) * 0.12 + Math.sin(tp.getX(i) * 9) * 0.015);
  tarp.computeVertexNormals();
  const roof = add(tarp, new THREE.MeshStandardMaterial({ color: "#b4541f", side: THREE.DoubleSide, roughness: 0.6, emissive: "#6b2a0c", emissiveIntensity: 0.5 }), 0, 2.12, 0.05, cart);
  roof.rotation.x = -Math.PI / 2 + 0.16;
  const kettle = [[0, 0], [0.13, 0], [0.16, 0.06], [0.14, 0.16], [0.07, 0.21], [0.03, 0.22], [0.02, 0.26], [0, 0.26]].map(([a, b]) => new THREE.Vector2(a, b));
  add(new THREE.LatheGeometry(kettle, 28), steel, -0.2, 0.99, 0.05, cart);
  tube([[-0.32, 1.06, 0.05], [-0.42, 1.12, 0.05], [-0.45, 1.22, 0.05]], 0.018, steel, cart);
  tube([[-0.3, 1.16, 0.05], [-0.2, 1.36, 0.05], [-0.1, 1.16, 0.05]], 0.01, metal, cart);
  add(new THREE.CylinderGeometry(0.13, 0.15, 0.08, 20), metal, -0.2, 0.95, 0.05, cart);
  const tumbler = new THREE.MeshStandardMaterial({ color: "#d9a35c", transparent: true, opacity: 0.6, roughness: 0.1 });
  for (let i = 0; i < 9; i++) add(new THREE.CylinderGeometry(0.03, 0.024, 0.085, 14), tumbler, 0.12 + (i % 5) * 0.085, 0.96, 0.18 - Math.floor(i / 5) * 0.1, cart);
  for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.07, 0.07, 0.2, 18), [steel, brass, plain("#8c3f24", 0.6)][i], 0.1 + i * 0.16, 1.02, -0.18, cart);
  light(new THREE.SphereGeometry(0.045, 16, 12), glowing("#ffd9a0", 8), 0, 1.82, 0.1, cart);
  const stove = new THREE.PointLight("#ffbf78", 3, 4.5, 1.6);
  stove.position.set(1.98, 1.72, 4.25);
  scene.add(stove);
  const steamMap = canvasTexture(128, 256, (g, w, h) => {
    g.filter = "blur(10px)";
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      g.fillStyle = `rgba(255,225,180,${0.2 * (1 - t)})`;
      g.beginPath();
      g.ellipse(w / 2 + Math.sin(t * 6) * 16, h * (0.92 - t * 0.8), 10 + t * 24, 18, 0, 0, 7);
      g.fill();
    }
  });
  light(new THREE.PlaneGeometry(0.42, 0.85), new THREE.MeshBasicMaterial({ map: steamMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), -0.42, 1.62, 0.08, cart);

  const walkers = [
    [person(kurta("#8a7f6d", "#2a2826"), 1.42, 5.5, 1.7, "#c98d17", -0.08), 1.42, 5.5, 0.1, -1.2],
    [person(saree("#7c2f1c", "#c08a2c"), -1.45, 2.5, 1.6, "#a8431f", 0.1, -1), -1.45, 2.5, -0.18, -0.9],
    [person(kurta("#27505d", "#8d826f"), -0.95, 2.62, 1.74, null, 0, -1), -0.95, 2.62, -0.55, -0.95],
    [person(kurta("#6d6455", "#3a332c"), 2.42, 3.3, 1.66, null, 0), 2.42, 3.3, 0, 0],
  ];

  bicycle(-2.42, 6.3, Math.PI / 2 + 0.05, -0.13);

  const mist = [haze(9, 5.5, 0, 1.8, 1.7, "rgba(255,196,130,.075)"), haze(9, 4, 0, 1.2, 4.9, "rgba(150,190,205,.05)")];

  scene.add(new THREE.HemisphereLight("#6fa9bd", "#2b2a2a", 0.62));
  const sky = shadowed(new THREE.DirectionalLight("#8cc4d8", 3.4), 1024, 1, 40);
  Object.assign(sky.shadow.camera, { left: -9, right: 9, top: 10, bottom: -10 });
  const front = shadowed(new THREE.SpotLight("#ffca92", 26, 20, 1.25, 0.6, 1.35), 1024, 0.2, 20);
  const ceiling = shadowed(new THREE.SpotLight("#ffe0ba", 30, 8, 1.35, 0.8, 1.3), 1024, 0.1, 8);
  const bounce = shadowed(new THREE.SpotLight("#f0c08e", 10, 9, 1.4, 0.8, 1.1), 512, 0.1, 9);
  const key = shadowed(new THREE.SpotLight("#ffe6c4", 24, 4, 0.42, 0.75, 1.4), 1024, 0.2, 4);
  key.target.position.set(0, 0.95, PLINTH_Z);
  const archGlow = new THREE.PointLight("#ffb75e", 3.4, 3, 1.5);
  archGlow.position.set(0, 0.5, -6.05);
  scene.add(archGlow);
  const signWash = new THREE.PointLight("#ffbd6a", 1.5, 4, 1.6);
  signWash.position.set(0, 3.7, 0.9);
  scene.add(signWash);

  const reflect = mirrorFloor(scene, [
    { mesh: street, puddles: 1, rough: 0.075, strength: 1.05 },
    { mesh: tiles, puddles: 0, rough: 0.03, strength: 0.75 },
  ]);

  const lens = { focus: 8, aperture: 0.02 };
  const look = new THREE.Vector3();
  const zStart = portrait ? 11.6 : 10.6;
  const zEnd = portrait ? -2.28 : -2.52;
  const update = (p) => {
    const t = lerp(p, smooth(0, 1, p), 0.35);
    const z = lerp(zStart, zEnd, t);
    const drift = 1 - smooth(0, 0.55, p);
    camera.position.set((portrait ? 0.18 : 0.5) * drift, lerp(1.42, 1.16, smooth(0.45, 1, p)), z);
    look.set(lerp(portrait ? 0 : -0.12, 0, smooth(0, 0.5, p)), lerp(portrait ? 2.5 : 1.95, portrait ? 1.06 : 1.05, smooth(0.12, 0.85, p)), PLINTH_Z);
    camera.lookAt(look);
    const open = smooth(0.42, 0.68, p) * 1.72;
    doors[0].rotation.y = open;
    doors[1].rotation.y = -open;
    walkers.forEach(([g, x, z0, dx, dz], i) => {
      g.position.x = x + dx * p * 1.6;
      g.position.z = z0 + dz * p * 1.2;
      g.position.y = dz ? Math.abs(Math.sin(p * 26 + i)) * 0.012 : 0;
    });
    mist[1].visible = z > 5.4;
    mist[0].visible = z > 2.1;
    mist[0].material.opacity = smooth(2.1, 4.5, z);
    lens.focus = Math.max(0.6, lerp(z - 0.2, z - PLINTH_Z, smooth(0.35, 0.62, p)));
    lens.aperture = lerp(0.032, 0.015, smooth(0.5, 1, p));
    hero.rotation.y = 0;
  };
  const sample = (i, renderer) => {
    const a = halton(i, 11);
    const b = halton(i, 13);
    const c = halton(i, 17);
    const d = halton(i, 19);
    const e = halton(i, 23);
    const tilt = Math.sqrt(a) * 0.95;
    const turn = b * Math.PI * 2;
    sky.position.set(Math.sin(tilt) * Math.cos(turn) * 16, Math.cos(tilt) * 16, 6 + Math.sin(tilt) * Math.sin(turn) * 16);
    sky.target.position.set(0, 0, 6);
    front.position.set((c - 0.5) * 4, 0.7 + d * 2, -0.7 - e * 0.9);
    front.target.position.set(front.position.x * 0.8, 1, 9);
    ceiling.position.set((a - 0.5) * 4.2, 2.85, -0.8 - c * 4.6);
    ceiling.target.position.set(ceiling.position.x, 0, ceiling.position.z - 0.01);
    bounce.position.set((d - 0.5) * 4.4, 0.06, -0.7 - b * 4.6);
    bounce.target.position.set(bounce.position.x * 0.8, 3, bounce.position.z + 0.01);
    key.position.set((b - 0.5) * 0.22, 2.9, PLINTH_Z + 0.75 + (e - 0.5) * 0.22);
    reflect(i, renderer, camera);
  };
  return { scene, camera, update, sample, lens, bloom: 0.2, saturation: 0.98 };
}
