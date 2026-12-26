import * as THREE from "three";
import { canvasTexture, softDisc } from "./common.js";
import { plasterMaterial, woodMaterial } from "./surfaces.js";

export const DIR = "/assets-src/derived";
export const SHOES = ["haldi", "mitti", "baarish", "kaajal"];
export const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
export const lerp = THREE.MathUtils.lerp;
export const hdr = (hex, k) => new THREE.Color(hex).multiplyScalar(k);

export async function makeKit(scene, rand) {
  const add = (geometry, material, x, y, z, parent = scene) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w, h, d, x, y, z, material, parent = scene, tile = 2) => {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    const spans = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    const ox = rand();
    const oy = rand();
    for (let i = 0; i < uv.count; i++) {
      const [a, b] = spans[Math.floor(i / 4)];
      uv.setXY(i, (uv.getX(i) * a) / tile + ox, (uv.getY(i) * b) / tile + oy);
    }
    return add(g, material, x, y, z, parent);
  };
  const tube = (points, radius, material, parent = scene, segments = 40) => add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), segments, radius, 6), material, 0, 0, 0, parent);
  const plain = (color, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const glowing = (hex, k) => {
    const m = new THREE.MeshBasicMaterial({ color: hdr(hex, k) });
    m.userData.glow = true;
    return m;
  };
  const light = (geometry, material, x, y, z, parent) => {
    const m = add(geometry, material, x, y, z, parent);
    m.castShadow = false;
    return m;
  };

  const metal = plain("#24211e", 0.42, 0.6);
  const brass = plain("#b98235", 0.32, 0.9);
  const steel = plain("#a8a49a", 0.28, 0.9);
  const timber = woodMaterial("#3b2417", 3);
  const paleWood = woodMaterial("#8a5a34", 9);
  const tealWood = woodMaterial("#2c5866", 14, 0.65);
  const walls = {
    mitti: plasterMaterial("#a34a2a", { seed: 2, under: "#b58a6a" }),
    haldi: plasterMaterial("#b98a34", { seed: 11, under: "#8f7f68" }),
    baarish: plasterMaterial("#3a6b78", { seed: 23, under: "#a3977f" }),
    dust: plasterMaterial("#a99c86", { seed: 31, under: "#7d6f60" }),
    clean: plasterMaterial("#cdbb9f", { seed: 41, peel: 1.2, grime: 0.1 }),
    lime: plasterMaterial("#9c4224", { seed: 51, peel: 1.2, grime: 0.12 }),
    deep: plasterMaterial("#35606e", { seed: 57, peel: 1.2, grime: 0.12 }),
  };
  const ledge = plasterMaterial("#8f8473", { seed: 61, peel: 0.7, grime: 0.9 });
  const concrete = plasterMaterial("#b3a897", { seed: 71, peel: 1.2, grime: 0.05, bump: 0.3 });

  const shoeMaps = Object.fromEntries(await Promise.all(SHOES.map(async (id) => {
    const map = await new THREE.TextureLoader().loadAsync(`${DIR}/${id}.png`);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 16;
    return [id, map];
  })));
  const shoe = (id, width, x, y, z, k, flip = false, parent = scene) => {
    const h = (width * 793) / 1600;
    const m = add(new THREE.PlaneGeometry(width, h), new THREE.MeshBasicMaterial({ map: shoeMaps[id], transparent: true, alphaTest: 0.35, color: new THREE.Color(k, k * 0.96, k * 0.88), side: THREE.DoubleSide }), x, y + h / 2 - width * 0.025, z, parent);
    m.scale.x = flip ? -1 : 1;
    m.receiveShadow = false;
    const c = light(new THREE.PlaneGeometry(width * 1.05, width * 0.34), contactMaterial, x, y + 0.003, z, parent);
    c.rotation.x = -Math.PI / 2;
    return m;
  };
  const contactMaterial = new THREE.MeshBasicMaterial({ map: softDisc("rgba(10,8,6,.9)"), transparent: true, depthWrite: false });

  const leafMap = canvasTexture(64, 128, (g) => {
    g.fillStyle = "#fff";
    g.beginPath();
    g.moveTo(32, 2);
    g.bezierCurveTo(66, 40, 60, 92, 32, 126);
    g.bezierCurveTo(4, 92, -2, 40, 32, 2);
    g.fill();
    g.strokeStyle = "#9a9a9a";
    g.lineWidth = 3;
    g.stroke(new Path2D("M32 4V124"));
  });
  const leafMaterial = new THREE.MeshStandardMaterial({ map: leafMap, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.45 });
  const foliage = (x, y, z, count, spread, droop = 0, size = 0.13) => {
    const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(size * 0.5, size).translate(0, size / 2, 0), leafMaterial, count);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * spread;
      const lift = rand();
      q.setFromEuler(new THREE.Euler((rand() - 0.3) * 1.7, a, (rand() - 0.5) * 1.6 + (droop ? Math.PI * 0.8 : 0)));
      m.compose(new THREE.Vector3(x + Math.cos(a) * r, y + (droop ? -lift * droop : lift * spread * 1.7), z + Math.sin(a) * r), q, new THREE.Vector3().setScalar(0.7 + rand() * 0.7));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, new THREE.Color().setHSL(0.27 + rand() * 0.07, 0.35, 0.11 + rand() * 0.13));
    }
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  };
  const potShape = [[0, 0], [0.11, 0], [0.16, 0.22], [0.185, 0.23], [0.185, 0.28], [0.15, 0.28], [0.14, 0.24]].map(([a, b]) => new THREE.Vector2(a, b));
  const pot = (x, z, k = 1, y = 0, material = plain("#8c4527", 0.9)) => {
    const m = add(new THREE.LatheGeometry(potShape, 28), material, x, y, z);
    m.scale.setScalar(k);
    foliage(x, y + 0.26 * k, z, Math.round(90 * k), 0.2 * k, 0, 0.17 * k);
  };

  const curtain = canvasTexture(256, 512, (g, w, h) => {
    const base = g.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, "#ffd68a");
    base.addColorStop(1, "#d98a2c");
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      const x = (i / 26) * w;
      const fold = g.createLinearGradient(x, 0, x + 13, 0);
      fold.addColorStop(0, "rgba(90,40,10,.42)");
      fold.addColorStop(1, "rgba(90,40,10,0)");
      g.fillStyle = fold;
      g.fillRect(x, 0, 13, h);
    }
    g.fillStyle = "rgba(60,28,10,.35)";
    g.fillRect(w * 0.47, 0, w * 0.06, h);
  });
  const darkGlass = plain("#0d1a20", 0.12, 0.4);
  const casement = (group, w, h, lit) => {
    box(w + 0.2, h + 0.2, 0.08, 0, 0, 0, ledge, group);
    if (lit) light(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: curtain, color: new THREE.Color(lit, lit, lit) }), 0, 0, 0.045, group);
    else box(w, h, 0.02, 0, 0, 0.04, darkGlass, group);
    for (const x of [-w / 2, 0, w / 2]) box(0.05, h, 0.07, x, 0, 0.06, tealWood, group);
    for (const y of [-h / 2, h * 0.18, h / 2]) box(w, 0.05, 0.07, 0, y, 0.06, tealWood, group);
    for (const s of [-1, 1]) {
      const leaf = new THREE.Group();
      leaf.position.set((s * w) / 2, 0, 0.08);
      leaf.rotation.y = s * -0.5;
      group.add(leaf);
      for (const x of [0.03, w / 2 - 0.03]) box(0.05, h, 0.04, s * x, 0, 0, tealWood, leaf);
      for (let k = 0; k < 15; k++) box(w / 2 - 0.08, 0.05, 0.018, (s * w) / 4, -h / 2 + 0.06 + (k * (h - 0.1)) / 14.5, 0, tealWood, leaf).rotation.x = 0.7;
    }
    box(w + 0.7, 0.08, 0.36, 0, h / 2 + 0.24, 0.16, ledge, group);
    box(w + 0.4, 0.07, 0.24, 0, -h / 2 - 0.14, 0.1, ledge, group);
  };

  const shadeShape = [[0.03, 0.2], [0.05, 0.17], [0.13, 0.12], [0.2, 0], [0.19, 0]].map(([a, b]) => new THREE.Vector2(a, b));
  const pendant = (x, y, z, top, k = 9) => {
    const shade = add(new THREE.LatheGeometry(shadeShape, 36), brass, x, y, z);
    shade.material = brass.clone();
    shade.material.side = THREE.DoubleSide;
    light(new THREE.SphereGeometry(0.05, 20, 14), glowing("#ffc777", k), x, y + 0.02, z);
    tube([[x, y + 0.2, z], [x, (y + top) / 2, z], [x, top, z]], 0.006, metal, scene, 4);
  };

  const figure = (draw) => canvasTexture(256, 640, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.lineCap = g.lineJoin = "round";
    draw(g, w, h);
  });
  const poly = (g, color, d) => {
    g.fillStyle = color;
    g.fill(new Path2D(d));
  };
  const folds = (g, color, lines) => {
    g.strokeStyle = color;
    g.lineWidth = 3;
    lines.forEach((d) => g.stroke(new Path2D(d)));
  };
  const kurta = (top, lower) => figure((g) => {
    poly(g, "#5a3a28", "M112 8C96 8 90 26 92 44C94 62 104 74 128 76C152 74 162 62 164 44C166 26 160 8 144 8Z");
    poly(g, "#191512", "M90 40C86 8 104 0 128 0C152 0 170 8 166 40C166 58 158 64 128 62C98 64 90 58 90 40Z");
    poly(g, lower, "M88 380L122 380L118 612L92 612ZM134 380L170 380L160 600L136 600Z");
    poly(g, "#1b1714", "M84 606L122 606L122 632L78 632ZM132 596L164 596L172 620L132 622Z");
    poly(g, top, "M110 70L146 70C176 78 194 88 200 118L214 262L212 316L188 316L180 250L184 420C160 432 100 434 76 420L80 250L66 316L44 312L46 250L58 118C64 88 84 78 110 70Z");
    poly(g, "#5a3a28", "M46 312L66 314L64 344L48 342ZM190 314L212 314L210 344L194 344Z");
    folds(g, "rgba(0,0,0,.28)", ["M128 90C126 200 122 320 126 420", "M82 150C92 230 86 330 92 420", "M176 150C166 230 172 330 166 420", "M66 130C74 180 78 220 80 250", "M192 130C184 180 180 220 180 250"]);
  });
  const saree = (body, border) => figure((g) => {
    poly(g, "#4d3122", "M108 14C94 26 94 60 112 74L146 74C162 60 162 26 148 14Z");
    poly(g, "#15110f", "M94 46C88 10 106 2 128 2C150 2 168 10 162 46C162 78 146 88 128 88C110 88 94 78 94 46Z");
    poly(g, body, "M106 74L150 74C180 84 190 100 192 130L198 240L184 300C196 400 200 520 198 606C150 622 104 622 58 606C58 500 66 400 74 300L58 240L64 130C68 100 78 84 106 74Z");
    poly(g, border, "M58 592C104 608 150 608 198 592L198 610C150 626 104 626 58 610Z");
    poly(g, border, "M150 74L166 80C130 180 92 260 72 330L74 296C96 230 128 150 150 74Z");
    poly(g, "#4d3122", "M58 236L72 290L88 296L84 274L74 236Z");
    folds(g, "rgba(0,0,0,.3)", ["M170 130C160 300 170 480 168 606", "M140 230C130 360 136 500 132 612", "M108 280C98 400 102 520 96 610", "M186 300C186 420 190 520 186 604"]);
    poly(g, "#1b1714", "M92 612L120 616L118 632L88 630ZM136 616L164 612L168 630L138 632Z");
  });
  const person = (map, x, z, height, umbrella, tilt = 0, flip = 1) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);
    const w = height * 0.4;
    const body = add(new THREE.PlaneGeometry(w, height), new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 }), 0, height / 2, 0, g);
    body.scale.x = flip;
    const pool = light(new THREE.PlaneGeometry(0.8, 0.4), contactMaterial, 0, 0.008, 0, g);
    pool.rotation.x = -Math.PI / 2;
    if (umbrella) {
      const top = new THREE.Group();
      top.position.set(flip * 0.05, height - 0.1, -0.06);
      top.rotation.set(0.2, 0.3, tilt);
      g.add(top);
      const ribs = 8;
      const dome = new THREE.SphereGeometry(0.72, ribs * 6, 14, 0, Math.PI * 2, 0, 0.92);
      const dp2 = dome.attributes.position;
      for (let i = 0; i < dp2.count; i++) {
        const a = Math.atan2(dp2.getZ(i), dp2.getX(i));
        const r = Math.hypot(dp2.getX(i), dp2.getZ(i));
        const between = Math.pow(Math.abs(Math.sin((a * ribs) / 2)), 0.8);
        dp2.setXYZ(i, dp2.getX(i) * (1 - between * 0.11), dp2.getY(i) - 0.44 + between * 0.05 * (r / 0.57), dp2.getZ(i) * (1 - between * 0.11));
      }
      dome.computeVertexNormals();
      add(dome, new THREE.MeshStandardMaterial({ color: umbrella, side: THREE.DoubleSide, roughness: 0.42, emissive: umbrella, emissiveIntensity: 0.05 }), 0, 0, 0, top);
      for (let k = 0; k < ribs; k++) {
        const a = (k / ribs) * Math.PI * 2;
        const rib = Array.from({ length: 7 }, (_, n) => {
          const t = (n / 6) * 0.92;
          return [Math.cos(a) * Math.sin(t) * 0.725, Math.cos(t) * 0.725 - 0.44, Math.sin(a) * Math.sin(t) * 0.725];
        });
        tube(rib, 0.005, metal, top, 12);
      }
      add(new THREE.CylinderGeometry(0.008, 0.008, 0.95, 8), metal, 0, -0.18, 0, top);
      add(new THREE.CylinderGeometry(0.006, 0.012, 0.08, 8), metal, 0, 0.31, 0, top);
    }
    return g;
  };
  const bicycle = (x, z, turn, lean) => {
    const cycle = new THREE.Group();
    cycle.position.set(x, 0, z);
    cycle.rotation.set(0, turn, 0);
    cycle.rotateX(lean);
    scene.add(cycle);
    const frame = plain("#17262b", 0.35, 0.5);
    for (const x of [-0.53, 0.53]) {
      add(new THREE.TorusGeometry(0.33, 0.014, 10, 60), plain("#0f0f0f", 0.8), x, 0.34, 0, cycle);
      add(new THREE.TorusGeometry(0.305, 0.007, 6, 60), steel, x, 0.34, 0, cycle);
      for (let k = 0; k < 14; k++) add(new THREE.CylinderGeometry(0.0018, 0.0018, 0.61, 4), steel, x, 0.34, 0, cycle).rotation.z = (k / 14) * Math.PI;
      add(new THREE.TorusGeometry(0.37, 0.016, 6, 30, 2.2), frame, x, 0.34, 0, cycle).rotation.z = 0.7;
    }
    const bar = (a, b, r = 0.014, m = frame) => tube([[...a, 0], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0], [...b, 0]], r, m, cycle, 4);
    bar([-0.53, 0.34], [-0.08, 0.32]);
    bar([-0.08, 0.32], [-0.2, 0.86]);
    bar([-0.18, 0.78], [0.36, 0.82]);
    bar([-0.08, 0.32], [0.36, 0.78]);
    bar([-0.53, 0.34], [-0.18, 0.78], 0.01);
    bar([0.53, 0.34], [0.34, 0.98]);
    tube([[0.22, 0.98, -0.26], [0.36, 1, -0.12], [0.36, 1, 0.12], [0.22, 0.98, 0.26]], 0.011, steel, cycle);
    add(new THREE.SphereGeometry(0.1, 18, 12), timber, -0.21, 0.92, 0, cycle).scale.set(1.35, 0.42, 0.7);
    box(0.4, 0.02, 0.16, -0.52, 0.74, 0, metal, cycle);
    box(0.42, 0.28, 0.36, -0.52, 0.89, 0, plain("#a9742a", 0.9), cycle);
    return cycle;
  };
  const haze = (w, h, x, y, z, color) => light(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: softDisc(color), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), x, y, z);
  const shadowed = (l, size, near, far) => {
    l.castShadow = true;
    l.shadow.mapSize.set(size, size);
    l.shadow.camera.near = near;
    l.shadow.camera.far = far;
    l.shadow.bias = -0.0006;
    l.shadow.normalBias = 0.02;
    scene.add(l, l.target);
    return l;
  };

  return { steel, add, box, tube, plain, glowing, light, metal, brass, timber, paleWood, tealWood, walls, ledge, concrete, shoe, contactMaterial, foliage, pot, casement, pendant, figure, kurta, saree, person, bicycle, haze, shadowed };
}
