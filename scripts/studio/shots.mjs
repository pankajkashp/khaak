export const STORE = {
  count: 144,
  samples: 64,
  sets: {
    desktop: { size: [1600, 900], quality: 64 },
    mobile: { size: [720, 1280], quality: 52 },
  },
};

export const WALK = {
  ids: ["mumbai", "delhi", "bengaluru", "kolkata"],
  samples: 96,
  sets: {
    desktop: { size: [2080, 1080], quality: 74 },
    mobile: { size: [900, 1600], quality: 68 },
  },
};

const rainBase = { size: [1600, 1200], place: "kolkata", mood: "storm", seed: 21, camera: [0, 0.42, 3.1], look: [0, 0.2, 0], fov: 27, puddle: 0.2, rain: 1500, quality: 80 };

export const RAIN = [
  { ...rainBase, name: "before", shoes: [{ id: "soaked", width: 1.35, sink: 0.035, light: 0.8 }] },
  { ...rainBase, name: "after", shoes: [{ id: "beaded", width: 1.35, sink: 0.035, light: 0.95 }] },
];

const tall = { size: [960, 1200] };

export const CITIES = [
  { ...tall, name: "city_01", place: "mumbai", mood: "dusk", seed: 3, camera: [0, 0.3, 3.6], fov: 30, look: [0, 0.42, 0], shoes: [{ id: "haldi", width: 1.05 }] },
  { ...tall, name: "city_02", place: "delhi", mood: "dawn", seed: 5, camera: [0.2, 0.62, 3.3], fov: 32, look: [0, 0.4, 0], shoes: [{ id: "mitti", width: 1.05, flip: true }] },
  { ...tall, name: "city_03", place: "bengaluru", mood: "storm", seed: 8, camera: [0, 0.34, 3], fov: 30, look: [0, 0.44, 0], shoes: [{ id: "view34", width: 1, sink: 0.05 }] },
  { ...tall, name: "city_04", place: "kolkata", mood: "night", seed: 9, camera: [-0.2, 0.28, 3.7], fov: 30, look: [0, 0.44, 0], roll: 0.05, shoes: [{ id: "baarish", width: 1.05 }] },
  { ...tall, name: "city_05", place: "mumbai", mood: "night", seed: 14, camera: [0, 0.36, 3.2], fov: 30, look: [0, 0.5, 0], shift: 1.6, shoes: [{ id: "view_back", width: 0.62 }] },
  { ...tall, name: "city_06", place: "delhi", mood: "dusk", seed: 17, camera: [0, 0.26, 2.3], fov: 32, look: [0.24, 0.34, 0], shoes: [{ id: "kaajal", width: 1.3 }] },
  { ...tall, name: "city_07", place: "bengaluru", mood: "dusk", seed: 23, camera: [0, 0.5, 3.6], fov: 30, look: [0, 0.4, 0], shift: -1.4, shoes: [{ id: "mitti", width: 1, x: 0.06 }, { id: "haldi", width: 0.95, x: -0.2, z: -0.7, light: 0.7, flip: true }] },
  { ...tall, name: "city_08", place: "kolkata", mood: "storm", seed: 29, camera: [0, 0.3, 3.4], fov: 30, look: [0, 0.4, 0], shoes: [{ id: "view_inside", width: 1.05 }] },
];

const square = { size: [720, 720], quality: 76 };

export const WALKED = [
  { name: "walked_01", place: "chai", mood: "night", seed: 31, camera: [0, 0.4, 2.7], shoes: [{ id: "haldi" }] },
  { name: "walked_02", place: "rooftop", mood: "dawn", seed: 32, camera: [0, 0.6, 2.7], puddle: 0.55, shoes: [{ id: "baarish", flip: true }] },
  { name: "walked_03", place: "metro", mood: "storm", seed: 33, camera: [0, 0.34, 2.6], puddle: 0.6, rain: 0, shoes: [{ id: "view34", width: 0.95, sink: 0.05 }] },
  { name: "walked_04", place: "beach", mood: "dusk", seed: 34, camera: [0, 0.4, 2.8], shoes: [{ id: "mitti" }], roll: -0.06 },
  { name: "walked_05", place: "corridor", mood: "dawn", seed: 35, camera: [0, 0.5, 2.6], puddle: 0.62, rain: 0, shoes: [{ id: "kaajal", flip: true }] },
  { name: "walked_06", place: "mumbai", mood: "night", seed: 36, camera: [0, 0.3, 2.5], shoes: [{ id: "view_back", width: 0.62 }] },
  { name: "walked_07", place: "rooftop", mood: "dusk", seed: 37, camera: [0.2, 0.34, 2.2], look: [-0.16, 0.24, 0], shoes: [{ id: "haldi", width: 1.3 }], roll: 0.07 },
  { name: "walked_08", place: "chai", mood: "dusk", seed: 38, camera: [0, 0.5, 2.8], shoes: [{ id: "kaajal" }] },
  { name: "walked_09", place: "metro", mood: "night", seed: 39, camera: [0, 0.4, 2.7], puddle: 0.6, rain: 0, shoes: [{ id: "mitti", flip: true }] },
  { name: "walked_10", place: "beach", mood: "storm", seed: 40, camera: [0, 0.45, 2.7], shoes: [{ id: "view_inside", width: 1.05 }] },
  { name: "walked_11", place: "corridor", mood: "dusk", seed: 41, camera: [0, 0.4, 2.7], puddle: 0.55, rain: 0, shoes: [{ id: "baarish" }] },
  { name: "walked_12", place: "kolkata", mood: "dawn", seed: 42, camera: [0, 0.4, 2.9], shoes: [{ id: "haldi", x: 0.08 }, { id: "baarish", x: -0.16, z: -0.6, light: 0.75, flip: true }] },
].map((s) => ({ ...square, ...s }));
