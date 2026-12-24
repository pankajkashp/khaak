import * as THREE from "three";
import { canvasTexture, seeded, softDisc } from "./common.js";
import { hdr, lerp, makeKit } from "./kit.js";
import { halton } from "./progressive.js";
import { fbm, mirrorFloor, plasterMaterial, stoneMaterial } from "./surfaces.js";

const MOODS = {
  mumbai: { seed: 41, sky: ["#23414f", "#7c5a58", "#d9804a", "#f2b063"], fog: "#8a5b4a", density: 0.013, dome: ["#a9b8c4", 1.7], hemi: ["#b08a80", "#2a2422", 0.75], rim: ["#ff9a55", 2.4] },
  delhi: { seed: 53, sky: ["#4f6468", "#94836c", "#d9a266", "#f0c184"], fog: "#a07a55", density: 0.014, dome: ["#d8d2c4", 1.6], hemi: ["#cbb79a", "#3a2c20", 0.8], rim: ["#ffc070", 3] },
  bengaluru: { seed: 67, sky: ["#163b48", "#2d6272", "#5c97a4", "#9cc3c4"], fog: "#3f7482", density: 0.026, dome: ["#a5d3e0", 2.3], hemi: ["#7fb4c2", "#1d2626", 0.75], rim: ["#b9e2e8", 1.6] },
  kolkata: { seed: 79, sky: ["#0a1a24", "#12303e", "#1f4a5a", "#47717a"], fog: "#17394a", density: 0.018, dome: ["#6fa6bc", 1.5], hemi: ["#4f8194", "#1a1614", 0.6], rim: ["#ffb566", 0.8] },
};

export const CITY_IDS = Object.keys(MOODS);

export async function buildCity(id, portrait) {
  const mood = MOODS[id];
  const rand = seeded(mood.seed);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(mood.fog);
  scene.fog = new THREE.FogExp2(mood.fog, mood.density);
  const camera = new THREE.PerspectiveCamera(portrait ? 50 : 34, 1, 0.05, 90);
  const kit = await makeKit(scene, rand);
  const { add, box, tube, plain, glowing, light, metal, steel, walls, ledge, concrete, contactMaterial, foliage, kurta, saree, person, bicycle, haze, shadowed } = kit;

  const near = (object) => {
    object.traverse((o) => {
      if (o.material !== contactMaterial) o.layers.set(1);
    });
    return object;
  };
  const pool = (w, d, x, z, parent = scene) => {
    const m = light(new THREE.PlaneGeometry(w, d), contactMaterial, x, 0.012, z, parent);
    m.rotation.x = -Math.PI / 2;
  };
  const lamp = (x, y, z, hex, power, reach = 9) => {
    const l = new THREE.PointLight(hex, power, reach, 1.6);
    l.position.set(x, y, z);
    scene.add(l);
  };

  const sky = canvasTexture(1024, 1024, (g, w, h) => {
    const image = g.createImageData(w, h);
    const stops = mood.sky.map((c) => new THREE.Color(c).convertLinearToSRGB());
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const cloud = fbm(x / w, y / h, 4, 6, 3 + mood.seed);
      const t = Math.min(2.999, Math.max(0, (y / h + (cloud - 0.48) * 0.5) * 3));
      const c = stops[Math.floor(t)].clone().lerp(stops[Math.floor(t) + 1], t % 1).multiplyScalar(0.8 + cloud * 0.42);
      image.data.set([c.r * 255, c.g * 255, c.b * 255, 255], (y * w + x) * 4);
    }
    g.putImageData(image, 0, 0);
  });
  light(new THREE.PlaneGeometry(110, 34), new THREE.MeshBasicMaterial({ map: sky, fog: false }), 0, 16.2, -46);

  const litWindows = (cols, rows, share, tone) => canvasTexture(cols * 16, rows * 20, (g, w, h) => {
    g.fillStyle = "#000";
    g.fillRect(0, 0, w, h);
    for (let c = 0; c < cols; c++) for (let r = 0; r < rows; r++) {
      if (rand() > share) continue;
      g.fillStyle = tone[Math.floor(rand() * tone.length)];
      g.globalAlpha = 0.35 + rand() * 0.65;
      g.fillRect(c * 16 + 4, r * 20 + 5, 8, 10);
    }
  });
  const tower = (x, z, w, h, color, share = 0.32) => {
    const map = litWindows(Math.round(w * 5), Math.round(h * 4), share, ["#ffcf86", "#ffe1ad", "#ffb861", "#bfe0e4"]);
    box(w, h, w * 0.8, x, h / 2, z, plain(color, 0.9));
    light(new THREE.PlaneGeometry(w * 0.96, h * 0.97), new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: hdr("#ffffff", 0.9) }), x, h / 2, z + w * 0.4 + 0.02);
    if (rand() > 0.5) box(w * 0.4, h * 0.08, w * 0.4, x, h * 1.04, z, plain(color, 0.9));
  };

  const wheel = (g, x, z, r = 0.3) => {
    const t = add(new THREE.CylinderGeometry(r, r, 0.17, 30), plain("#121110", 0.85), x, r, z, g);
    t.rotation.x = Math.PI / 2;
    const hub = add(new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.19, 24), steel, x, r, z, g);
    hub.rotation.x = Math.PI / 2;
  };
  const extrude = (d, depth, material, g, bevel = 0.05) => {
    const s = new THREE.Shape();
    d.forEach(([k, ...n]) => (k === "M" ? s.moveTo(...n) : k === "L" ? s.lineTo(...n) : s.bezierCurveTo(...n)));
    const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 20 });
    return add(geo, material, 0, 0, -depth / 2, g);
  };
  const taxi = (x, z, body, roof, turn = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = turn;
    scene.add(g);
    const paint = new THREE.MeshPhysicalMaterial({ color: body, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12 });
    const top = new THREE.MeshPhysicalMaterial({ color: roof, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 });
    extrude([["M", -1.9, 0.34], ["C", -1.98, 0.5, -1.96, 0.68, -1.86, 0.74], ["C", -1.5, 0.84, -1.2, 0.86, -0.92, 0.87], ["L", 1.2, 0.87], ["C", 1.6, 0.86, 1.84, 0.82, 1.9, 0.74], ["C", 1.95, 0.6, 1.94, 0.44, 1.88, 0.34], ["L", 1.5, 0.34], ["C", 1.48, 0.76, 0.86, 0.76, 0.84, 0.34], ["L", -0.86, 0.34], ["C", -0.88, 0.76, -1.5, 0.76, -1.52, 0.34]], 1.34, paint, g);
    extrude([["M", -0.95, 0.86], ["C", -0.78, 1.12, -0.6, 1.34, -0.42, 1.4], ["C", 0, 1.46, 0.5, 1.45, 0.72, 1.4], ["C", 0.95, 1.32, 1.12, 1.08, 1.24, 0.86]], 1.14, top, g);
    const pane = plain("#0e1a1f", 0.08, 0.3);
    for (const s of [1, -1]) {
      for (const d of [[[-0.76, 0.92], [-0.42, 1.31], [-0.02, 1.34], [-0.02, 0.92]], [[0.06, 0.92], [0.06, 1.34], [0.62, 1.31], [0.94, 0.92]]]) {
        const p = new THREE.Shape(d.map(([a, b]) => new THREE.Vector2(a, b)));
        const m = add(new THREE.ShapeGeometry(p), pane, 0, 0, s * 0.632, g);
        m.material.side = THREE.DoubleSide;
      }
      box(3.5, 0.03, 0.02, 0, 0.62, s * 0.725, steel, g);
      for (const hx of [-0.12, 0.72]) box(0.14, 0.025, 0.03, hx, 0.78, s * 0.725, steel, g);
      for (const wx of [-1.19, 1.17]) wheel(g, wx, s * 0.62);
      light(new THREE.SphereGeometry(0.1, 18, 12), glowing("#ffe2ab", 5), -1.92, 0.62, s * 0.48, g);
      light(new THREE.BoxGeometry(0.05, 0.11, 0.16), glowing("#ff4a2a", 2.2), 1.96, 0.66, s * 0.5, g);
    }
    for (const bx of [-2, 2]) box(0.07, 0.1, 1.44, bx, 0.42, 0, steel, g);
    light(new THREE.BoxGeometry(0.34, 0.13, 0.16), glowing("#ffcf6e", 1.7), 0.05, 1.56, 0, g);
    box(0.4, 0.03, 0.2, 0.05, 1.475, 0, metal, g);
    pool(4.6, 2, 0, 0, g);
    return near(g);
  };
  const auto = (x, z, turn = 0) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = turn;
    scene.add(g);
    const green = new THREE.MeshPhysicalMaterial({ color: "#1f4b3c", roughness: 0.35, clearcoat: 0.8 });
    const canvas = plain("#d49a1c", 0.75);
    extrude([["M", -1.18, 0.36], ["C", -1.26, 0.6, -1.16, 0.86, -0.98, 0.92], ["L", -0.8, 0.92], ["L", -0.62, 0.4], ["L", 0.2, 0.4], ["L", 0.28, 0.86], ["L", 1.12, 0.86], ["C", 1.22, 0.7, 1.22, 0.5, 1.14, 0.36], ["L", 0.94, 0.36], ["C", 0.92, 0.7, 0.44, 0.7, 0.42, 0.34], ["L", -0.6, 0.3]], 1.02, green, g, 0.04);
    extrude([["M", -0.9, 1.5], ["C", -0.86, 1.68, -0.7, 1.75, -0.5, 1.76], ["L", 0.9, 1.74], ["C", 1.08, 1.7, 1.16, 1.5, 1.16, 1.3], ["L", 1.16, 0.88], ["L", 0.5, 0.88], ["L", 0.44, 1.42], ["L", -0.86, 1.44]], 1.08, canvas, g, 0.04);
    for (const s of [-1, 1]) {
      tube([[-0.98, 0.92, s * 0.5], [-0.92, 1.2, s * 0.5], [-0.86, 1.48, s * 0.5]], 0.02, metal, g, 8);
      tube([[-0.18, 0.44, s * 0.53], [-0.18, 0.95, s * 0.53], [-0.18, 1.45, s * 0.53]], 0.016, metal, g, 8);
      wheel(g, 0.68, s * 0.45, 0.24);
      box(1.7, 0.04, 0.02, 0.2, 0.62, s * 0.555, canvas, g);
      light(new THREE.BoxGeometry(0.04, 0.1, 0.12), glowing("#ff4a2a", 2.4), 1.24, 0.66, s * 0.42, g);
    }
    box(0.5, 0.42, 0.9, 0.55, 0.72, 0, plain("#241d18", 0.7), g);
    wheel(g, -0.98, 0, 0.24);
    light(new THREE.SphereGeometry(0.1, 18, 12), glowing("#ffe6b4", 6), -1.24, 0.74, 0, g);
    const screen = box(0.02, 0.5, 0.96, -0.93, 1.2, 0, new THREE.MeshStandardMaterial({ color: "#cfe6ea", transparent: true, opacity: 0.16, roughness: 0.05 }), g);
    screen.rotation.z = -0.12;
    pool(3, 1.7, 0, 0, g);
    return near(g);
  };
  const post = (x, z, h = 3.7, hex = "#ffc27a", reach = 1) => {
    tube([[x, 0, z], [x, h * 0.6, z], [x, h - 0.25, z], [x + 0.25 * reach, h, z], [x + 0.75 * reach, h + 0.02, z]], 0.045, metal);
    add(new THREE.CylinderGeometry(0.1, 0.14, 0.5, 14), metal, x, 0.25, z);
    const head = add(new THREE.SphereGeometry(0.17, 20, 10, 0, 7, 0, 1.6), metal, x + 0.78 * reach, h - 0.03, z);
    head.scale.y = 0.6;
    light(new THREE.SphereGeometry(0.1, 16, 12), glowing(hex, 11), x + 0.78 * reach, h - 0.07, z);
    lamp(x + 0.78 * reach, h - 0.3, z, hex, 9, 9);
    pool(0.7, 0.7, x, z);
  };
  const palm = (x, z, h, lean) => {
    const top = [x + lean, h, z];
    tube([[x, 0, z], [x + lean * 0.3, h * 0.5, z], top], 0.075, plain("#3a2f26", 0.95));
    const frond = plain("#22382a", 0.6);
    frond.side = THREE.DoubleSide;
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2 + rand();
      const r = 1 + rand() * 0.5;
      for (let k = 0; k < 16; k++) {
        const t = k / 15;
        const px = top[0] + Math.cos(a) * r * t;
        const py = top[1] + Math.sin(t * 2.4) * 0.42 - t * t * 0.75;
        const pz = top[2] + Math.sin(a) * r * t;
        for (const s of [-1, 1]) {
          const leaf = add(new THREE.PlaneGeometry(0.035, 0.42 * (1 - t * 0.55)).translate(0, -0.18, 0), frond, px, py, pz);
          leaf.rotation.set(s * 0.6 * Math.sin(a), -a, s * 0.75);
        }
      }
    }
  };
  const tree = (x, y, z, k, bloom) => {
    tube([[x, 0, z], [x + 0.1, y * 0.5, z], [x - 0.08, y, z]], 0.13 * k, plain("#2b2520", 0.95));
    for (let i = 0; i < 7; i++) foliage(x + (rand() - 0.5) * 2.6 * k, y + (rand() - 0.35) * 0.9 * k, z + (rand() - 0.5) * 1.2, 520, 0.75 * k, 0, 0.24);
    if (!bloom) return;
    const petals = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 6, 5), plain("#b4431f", 0.7), 420);
    const m = new THREE.Matrix4();
    for (let i = 0; i < 420; i++) {
      const a = rand() * 7;
      const r = Math.sqrt(rand()) * 1.7 * k;
      petals.setMatrixAt(i, m.makeTranslation(x + Math.cos(a) * r, y + 0.5 * k + rand() * k, z + 0.5 + Math.sin(a) * 0.7));
    }
    scene.add(petals);
  };
  const bulbs = (ax, ay, bx, by, z, count, hex = "#ffc06a") => {
    const at = (t) => [lerp(ax, bx, t), lerp(ay, by, t) - Math.sin(t * Math.PI) * 0.4, z];
    tube(Array.from({ length: 9 }, (_, i) => at(i / 8)), 0.007, metal);
    for (let i = 1; i < count; i++) light(new THREE.SphereGeometry(0.035, 10, 8), glowing(hex, 6), ...at(i / count));
  };

  const street = add(new THREE.PlaneGeometry(44, 26), stoneMaterial(id === "delhi" ? "#8a7860" : "#625e58"), 0, 0, -1);
  street.geometry.attributes.uv.array.forEach((v, i, a) => (a[i] = v * (i % 2 ? 26 : 44) * 0.36));
  street.rotation.x = -Math.PI / 2;
  const wide = portrait ? 0.52 : 1;

  if (id === "mumbai") {
    box(44, 0.62, 0.55, 0, 0.31, -5.6, concrete, scene, 1.4);
    box(44, 0.1, 0.72, 0, 0.66, -5.6, ledge, scene, 1.4);
    box(44, 0.16, 2.2, 0, 0.08, -4.4, ledge, scene, 1.6);
    const sea = light(new THREE.PlaneGeometry(110, 34), new THREE.MeshStandardMaterial({ color: "#4a5a60", roughness: 0.25, metalness: 0.5 }), 0, 0.02, -24);
    sea.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 34; i++) {
      const t = i / 33;
      const x = lerp(-27, 27, t);
      const h = 2 + rand() * 4.4 + Math.pow(Math.sin(t * Math.PI * 2.4 + 0.7), 2) * 4.6;
      tower(x, -34 - rand() * 4, 1 + rand() * 1.2, h, "#24262e");
    }
    for (let i = 0; i < 64; i++) light(new THREE.SphereGeometry(0.075, 8, 6), glowing("#ffd08a", 7), lerp(-26, 26, i / 63), 0.95 + Math.sin((i / 63) * Math.PI) * 0.12, -31 + Math.pow(i / 31.5 - 1, 2) * 5);
    for (const x of portrait ? [-2.6, 2.9] : [-8.6, -4.4, 2.2, 8.4]) post(x, -4.5, 3.9);
    palm(-6.9 * wide, -4.9, 4.4, 0.5);
    palm(6.2 * wide, -5, 5, -0.6);
    taxi(portrait ? 1.5 : 4.1, -2.3, "#17181a", "#e0a21c", 0.08);
    near(person(saree("#1f3e4a", "#e0a21c"), portrait ? -1.55 : -4, -3.1, 1.6, "#f2b11b", 0.06));
    near(person(kurta("#d8cbb4", "#3a332c"), portrait ? -1.05 : -3.45, -3.05, 1.74, null));
    near(person(kurta("#7c2f1c", "#2a2826"), portrait ? 9 : -7.3, -3.5, 1.7, "#9c4224", -0.05, -1));
  }

  if (id === "delhi") {
    const red = plasterMaterial("#a65a3c", { seed: 5, under: "#c08f68", peel: 0.66, grime: 0.5 });
    const pale = plasterMaterial("#d6bf9c", { seed: 6, under: "#a65a3c", peel: 0.72, grime: 0.4 });
    const Z = -15;
    const wall = new THREE.Shape();
    [[-7, 0], [7, 0], [7, 6.4], [3, 6.4], [3, 7.7], [-3, 7.7], [-3, 6.4], [-7, 6.4]].forEach(([a, b], i) => (i ? wall.lineTo(a, b) : wall.moveTo(a, b)));
    const cusped = (cx, w, y0, y1, lobes) => {
      const p = new THREE.Path();
      const r = w / 2;
      p.moveTo(cx - r, y0);
      p.lineTo(cx + r, y0);
      p.lineTo(cx + r, y1);
      for (let i = 0; i <= lobes * 10; i++) {
        const t = i / (lobes * 10);
        const a = t * Math.PI;
        const bump = Math.abs(Math.sin(t * Math.PI * lobes)) * 0.05 * w;
        const peak = Math.exp(-Math.pow((t - 0.5) * 8, 2)) * 0.12 * w;
        p.lineTo(cx + Math.cos(a) * (r - 0.05 * w + bump), y1 + Math.sin(a) * (r * 0.95 - 0.05 * w + bump) + peak);
      }
      p.lineTo(cx - r, y0);
      return p;
    };
    wall.holes.push(cusped(0, 3.5, 0.02, 3.6, 9));
    for (const s of [-1, 1]) for (const [y0, y1] of [[0.6, 1.9], [3.5, 4.7]]) for (const x of [3.9, 5.9]) wall.holes.push(cusped(s * x, 1.1, y0, y1, 5));
    const face = new THREE.ExtrudeGeometry(wall, { depth: 1.1, bevelEnabled: false });
    face.attributes.uv.array.forEach((v, i, a) => (a[i] = v / 3));
    add(face, red, 0, 0, Z);
    box(13.9, 6.3, 0.1, 0, 3.15, Z - 0.02, plain("#2a1a12", 0.95)).visible = false;
    for (const s of [-1, 1]) for (const [y] of [[0.6], [3.5]]) for (const x of [3.9, 5.9]) {
      box(1.3, 2.1, 0.1, s * x, y + 0.95, Z + 0.25, plain("#3b2216", 0.95));
      if (rand() > 0.4) light(new THREE.PlaneGeometry(0.9, 1.6), new THREE.MeshBasicMaterial({ map: softDisc("rgba(255,180,90,.75)"), transparent: true, depthWrite: false }), s * x, y + 0.7, Z + 0.32);
    }
    for (const [y, w, d] of [[3.05, 14.2, 1.5], [6.4, 14.3, 1.6]]) {
      box((w - 6.2) / 2, 0.16, d, -(w + 6.2) / 4, y, Z + 0.6, pale);
      box((w - 6.2) / 2, 0.16, d, (w + 6.2) / 4, y, Z + 0.6, pale);
    }
    box(6.3, 0.2, 1.7, 0, 7.75, Z + 0.6, pale);
    for (const x of [-2.35, 2.35]) box(0.16, 7.4, 0.1, x, 3.7, Z + 1.12, pale);
    box(4.86, 0.16, 0.1, 0, 6.7, Z + 1.12, pale);
    for (let i = 0; i < 15; i++) add(new THREE.SphereGeometry(0.16, 14, 10), pale, -2.8 + i * 0.4, 7.98, Z + 0.7).scale.y = 1.5;
    for (const s of [-1, 1]) for (let i = 0; i < 10; i++) add(new THREE.SphereGeometry(0.15, 14, 10), pale, s * (3.3 + i * 0.4), 6.6, Z + 0.7).scale.y = 1.5;
    const chhatri = (x, y, k) => {
      const g = new THREE.Group();
      g.position.set(x, y, Z + 0.55);
      g.scale.setScalar(k);
      scene.add(g);
      for (const dx of [-0.6, -0.2, 0.2, 0.6]) for (const dz of [-0.45, 0.45]) add(new THREE.CylinderGeometry(0.055, 0.07, 1.1, 10), pale, dx, 0.55, dz, g);
      box(1.7, 0.12, 1.4, 0, 1.15, 0, red, g);
      const dome = [[0.66, 0], [0.76, 0.16], [0.74, 0.4], [0.55, 0.72], [0.26, 0.93], [0.07, 1.03], [0.05, 1.16], [0.08, 1.22], [0.02, 1.4], [0, 1.42]].map(([a, b]) => new THREE.Vector2(a, b));
      add(new THREE.LatheGeometry(dome, 36), pale, 0, 1.2, 0, g);
    };
    for (const [x, y, k] of [[-6.2, 6.5, 0.95], [6.2, 6.5, 0.95], [-2.3, 7.85, 1], [2.3, 7.85, 1]]) chhatri(x, y, k);
    light(new THREE.PlaneGeometry(13, 11), new THREE.MeshBasicMaterial({ map: softDisc("rgba(255,206,130,.6)"), transparent: true, depthWrite: false, fog: false }), 0, 2.6, Z - 5);
    for (const s of [-1, 1]) {
      const x = s * (portrait ? 6.6 : 11.4);
      box(6, 5 + rand() * 1.4, 4, x, 2.7, -9.8, s > 0 ? walls.dust : walls.haldi);
      box(5.4, 0.08, 1.2, x, 2.7, -7.3, plain("#8c3f24", 0.8)).rotation.x = 0.22;
      box(4.6, 2.2, 0.1, x, 1.2, -7.78, plain("#4c3a2c", 0.8));
    }
    bulbs(-9 * wide, 4.9, 0, 4.3, -5.4, 20);
    bulbs(0, 4.3, 9 * wide, 4.9, -5.4, 20);
    for (const [x, h, r] of [[-3.4, 9.5, 0.45], [4.6, 7, 0.4]]) {
      const far = plain("#6d4a38", 0.95);
      add(new THREE.CylinderGeometry(r * 0.7, r, h, 20), far, x * 3.4, h / 2, -34);
      add(new THREE.SphereGeometry(r * 1.1, 20, 14), far, x * 3.4, h, -34).scale.y = 1.4;
    }
    const bird = canvasTexture(64, 32, (g) => {
      g.strokeStyle = "#1c1612";
      g.lineWidth = 4;
      g.lineCap = "round";
      g.stroke(new Path2D("M4 20C14 4 26 8 32 18C38 8 50 4 60 20"));
    });
    for (let i = 0; i < 22; i++) light(new THREE.PlaneGeometry(0.34, 0.17), new THREE.MeshBasicMaterial({ map: bird, transparent: true, depthWrite: false }), (1.5 + rand() * 6) * wide * (rand() > 0.3 ? 1 : -1), 4.4 + rand() * 2.2, -6 + rand() * 2).rotation.z = (rand() - 0.5) * 0.7;
    const ride = bicycle(portrait ? 1.5 : 3.9, -2.4, Math.PI - 0.1, 0);
    pool(1.7, 0.5, portrait ? 1.5 : 3.9, -2.4);
    near(ride);
    near(person(kurta("#d8cbb4", "#5a4a3a"), portrait ? 1.2 : 3.35, -2.75, 1.74, "#9c4224", -0.05));
    near(person(saree("#9c4224", "#f2b11b"), portrait ? -1.4 : -4.2, -3, 1.6, "#1f3e4a", 0.08));
    near(person(saree("#c98f1c", "#7c2f1c"), portrait ? -9 : -6.7, -4, 1.58, "#f2b11b", -0.06, -1));
    near(person(kurta("#27505d", "#8d826f"), portrait ? 9 : 6.6, -4.2, 1.72, null, 0));
  }

  if (id === "bengaluru") {
    const grey = plasterMaterial("#a9aeaa", { seed: 7, peel: 1.2, grime: 0.95, bump: 0.6 });
    const Z = -11.5;
    for (let x = -21; x <= 21; x += 7) {
      const px = x + (portrait ? 2.6 : 3.1);
      add(new THREE.CylinderGeometry(0.62, 0.68, 2.9, 40), grey, px, 1.45, Z);
      extrude([["M", -0.66, 0], ["L", 0.66, 0], ["C", 0.9, 0.5, 1.7, 0.7, 1.9, 1], ["L", -1.9, 1], ["C", -1.7, 0.7, -0.9, 0.5, -0.66, 0]], 1.3, grey, scene, 0).position.set(px, 2.75, Z - 0.65);
    }
    box(50, 0.7, 3.2, 0, 4.05, Z, grey, scene, 3);
    box(50, 0.4, 0.14, 0, 4.6, Z + 1.6, grey, scene, 3);
    const coach = plain("#c9cfcc", 0.35, 0.5);
    for (let i = -2; i <= 1; i++) {
      const cx = i * 7.4 + 5;
      box(7.2, 1.75, 1.8, cx, 5.75, Z, coach);
      box(7.21, 0.22, 1.82, cx, 5.12, Z, plain("#9c4224", 0.5));
      light(new THREE.BoxGeometry(6.8, 0.62, 1.83), new THREE.MeshBasicMaterial({ color: hdr("#ffe3b0", 1.5) }), cx, 5.95, Z);
      for (let k = 0; k < 9; k++) box(k % 3 === 1 ? 0.5 : 0.12, 0.66, 1.85, cx - 3.2 + k * 0.8, 5.95, Z, coach);
    }
    for (const [x, z, k] of [[-11, -16, 1.5], [-5.2, -17, 1.6], [1.4, -17.5, 1.5], [7.6, -16, 1.6], [13.6, -17, 1.5]]) tree(x, 3.1 * k * 0.8, z, k, false);
    tree(-6.6 * wide, 3.1, -4.6, 1.15, true);
    if (!portrait) tree(9.2, 3.2, -4.7, 1.1, true);
    for (const [x, w, h] of [[-15, 4, 9], [-9.5, 3, 12], [13, 4, 11], [17, 3, 8]]) tower(x, -24, w, h, "#2d4b55", 0.45);
    box(44, 0.18, 1.6, 0, 0.09, -5, ledge, scene, 1.6);
    for (const x of portrait ? [-3] : [-1.6, 6.4]) post(x, -4.7, 3.6, "#ffd9a0");
    auto(portrait ? 1.4 : 4, -2.4, 0.12);
    near(person(kurta("#1f3e4a", "#8d826f"), portrait ? -1.4 : -4.1, -2.9, 1.74, "#f2b11b", 0.07));
    near(person(saree("#9c4224", "#d8cbb4"), portrait ? -9 : -4.75, -3, 1.6, "#d8cbb4", -0.04, -1));
  }

  if (id === "kolkata") {
    const iron = plain("#6f8288", 0.5, 0.5);
    const Z = -20;
    const beam = (a, b, r = 0.12) => tube([a, a.map((v, i) => (v + b[i]) / 2), b], r, iron, scene, 2);
    const chord = (x) => {
      const d = Math.min(1, Math.abs(Math.abs(x) - 8) / 8);
      return Math.abs(x) <= 8 ? 5.6 + Math.pow(d, 1.7) * -2.2 + 5 * Math.pow(1 - d, 1.8) : 4 + 6.6 * Math.pow(1 - d, 1.5);
    };
    for (const dz of [0, -2.4]) {
      for (let x = -16; x < 16; x += 1) {
        beam([x, chord(x), Z + dz], [x + 1, chord(x + 1), Z + dz], 0.13);
        beam([x, 3.3, Z + dz], [x, chord(x), Z + dz], 0.06);
        const up = Math.round(x) % 2 === 0;
        beam([x, up ? 3.3 : chord(x), Z + dz], [x + 1, up ? chord(x + 1) : 3.3, Z + dz], 0.06);
        light(new THREE.SphereGeometry(0.06, 8, 6), glowing("#ffd08a", 8), x, chord(x) + 0.16, Z + dz + 0.1);
      }
      for (const x of [-8, 8]) for (const s of [-0.7, 0.7]) box(0.36, 10.8, 0.36, x + s, 5.4, Z + dz, iron);
    }
    box(44, 0.4, 3, 0, 3.15, Z - 1.2, iron);
    for (let i = 0; i < 44; i++) light(new THREE.SphereGeometry(0.07, 8, 6), glowing(i % 5 ? "#ffcf8a" : "#ff7a4a", 7), -21 + i, 3.55, Z + 0.4);
    const river = light(new THREE.PlaneGeometry(90, 30), new THREE.MeshStandardMaterial({ color: "#1c3843", roughness: 0.2, metalness: 0.6 }), 0, 0.02, -25);
    river.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 20; i++) tower(-27 + i * 2.8, -40, 2 + rand(), 1.4 + rand() * 3, "#122a35", 0.3);
    box(44, 0.7, 0.4, 0, 0.35, -8.2, ledge, scene, 1.6);
    for (const x of portrait ? [-2.4, 3.2] : [-9, -0.6, 6.9]) post(x, -7, 3.8, "#ffbf78");
    const track = portrait ? -2.75 : -4.6;
    for (const z of [track - 0.45, track + 0.45]) box(44, 0.02, 0.07, 0, 0.012, z, steel);
    const tram = new THREE.Group();
    tram.position.set(portrait ? -2.9 : -6, 0, track);
    scene.add(tram);
    const cream = new THREE.MeshPhysicalMaterial({ color: "#d9cba9", roughness: 0.38, clearcoat: 0.6 });
    const rust = new THREE.MeshPhysicalMaterial({ color: "#8a3a20", roughness: 0.38, clearcoat: 0.6 });
    box(6.2, 0.85, 1.7, 0, 0.85, 0, rust, tram);
    box(6.2, 0.14, 1.74, 0, 1.3, 0, cream, tram);
    box(6.2, 0.34, 1.7, 0, 2.35, 0, cream, tram);
    box(6, 0.16, 1.5, 0, 2.6, 0, plain("#55514a", 0.7), tram);
    light(new THREE.BoxGeometry(6, 0.9, 1.5), new THREE.MeshBasicMaterial({ color: hdr("#ffca82", 1.15) }), 0, 1.78, 0, tram);
    for (let k = 0; k <= 9; k++) box(k % 9 ? 0.09 : 0.24, 0.96, 1.72, -3 + (k * 6) / 9, 1.8, 0, cream, tram);
    for (let k = 0; k < 9; k++) {
      if (rand() > 0.55) continue;
      const head = add(new THREE.SphereGeometry(0.12, 14, 12), plain("#1a1310", 0.9), -2.6 + (k * 6) / 9, 1.72, 0.78, tram);
      head.scale.y = 1.2;
      box(0.34, 0.24, 0.05, -2.6 + (k * 6) / 9, 1.46, 0.78, plain("#1a1310", 0.9), tram);
    }
    for (const x of [-2, -1.3, 1.3, 2]) wheel(tram, x, 0.7, 0.24);
    light(new THREE.SphereGeometry(0.13, 18, 12), glowing("#fff0c8", 7), 3.14, 0.95, 0.35, tram);
    tube([[0.4, 2.68, 0], [-0.7, 3.4, 0], [-1.8, 4.1, 0]], 0.02, metal, tram, 6);
    pool(7, 2.2, 0, 0, tram);
    near(tram);
    lamp(tram.position.x, 1.5, -1.4, "#ffc27a", 6, 6);
    for (const dy of [0, 0.35]) tube([[-22, 4.1 + dy, track], [0, 4.02 + dy, track], [22, 4.1 + dy, track]], 0.012, metal);
    if (!portrait) taxi(5, -2.1, "#d99a1a", "#d99a1a", 0.06);
    near(person(kurta("#8a7f6d", "#2a2826"), portrait ? 1.2 : 1.9, -3.6, 1.72, "#1f5a6a", -0.06));
    near(person(saree("#d8cbb4", "#9c4224"), portrait ? 1.8 : 2.6, -3.7, 1.58, "#9c4224", 0.08));
  }

  haze(26, 7, 0, 1.8, -7.4, id === "delhi" ? "rgba(255,206,140,.1)" : id === "mumbai" ? "rgba(255,170,110,.12)" : "rgba(150,200,212,.07)");

  scene.add(new THREE.HemisphereLight(...mood.hemi));
  const dome = shadowed(new THREE.DirectionalLight(...mood.dome), 1024, 1, 60);
  Object.assign(dome.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 });
  const rim = shadowed(new THREE.DirectionalLight(...mood.rim), 1024, 1, 60);
  Object.assign(rim.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14 });
  const fill = new THREE.PointLight("#ffd9b0", id === "kolkata" ? 16 : 9, 16, 1.3);
  fill.position.set(0, 2.6, 4);
  scene.add(fill);

  scene.traverse((o) => {
    if (o.isLight) o.layers.enable(1);
  });

  const reflect = mirrorFloor(scene, [{ mesh: street, puddles: 1, rough: 0.085, strength: 1.2 }], mood.seed * 1.7);
  const lens = { focus: 9.6, aperture: 0.03 };
  const update = () => {
    camera.position.set(0, 0.95, 6.8);
    camera.lookAt(0, portrait ? 2.05 : 1.62, -6);
  };
  const sample = (i, renderer) => {
    const tilt = Math.sqrt(halton(i, 11)) * 1.05;
    const turn = halton(i, 13) * Math.PI * 2;
    dome.position.set(Math.sin(tilt) * Math.cos(turn) * 24, Math.cos(tilt) * 24, -4 + Math.sin(tilt) * Math.sin(turn) * 24);
    dome.target.position.set(0, 0, -4);
    rim.position.set((halton(i, 17) - 0.5) * 16 + 3, 8 + halton(i, 19) * 7, -30);
    rim.target.position.set(0, 0, -2);
    reflect(i, renderer, camera);
  };
  return { scene, camera, update, sample, lens, bloom: 0.2, saturation: 1, vignette: 0 };
}
