import type { ThemeName } from "./theme";

export const SITE = {
  name: "KHAAK",
  title: "KHAAK MONSOON 01 — Built in dust. Tested in rain.",
  description:
    "KHAAK MONSOON 01 is a waterproof everyday sneaker for Indian streets: dust in summer, flooded roads in the monsoon. A concept brand.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_IN",
  concept: "KHAAK is a fictional brand. This site is a design concept. Nothing here is for sale.",
} as const;

export const PRODUCT = {
  name: "MONSOON 01",
  price: "Rs 7,499",
  promise: "Built in dust. Tested in rain.",
  sizes: ["6", "7", "8", "9", "10", "11"],
} as const;

export const SPECS = [
  { label: "Membrane", value: "3-layer waterproof" },
  { label: "Midsole", value: "28 mm rebound foam" },
  { label: "Outsole", value: "4 mm siped rubber" },
  { label: "Weight", value: "340 g (UK 8)" },
] as const;

export const NAV = {
  links: [
    { label: "Monsoon 01", href: "#hero" },
    { label: "Layers", href: "#layers" },
    { label: "Streets", href: "#streets" },
  ],
  cartCount: 0,
  solidAfter: "#hero",
  heightPx: 72,
} as const;

export const SCROLL = {
  lerp: 0.1,
  wheelMultiplier: 1,
  touchMultiplier: 1,
  toMs: 1000,
} as const;

export const THREE_CONFIG = {
  dpr: [1, 1.5] as [number, number],
  idleTimeoutMs: 1200,
} as const;

export const BREAKPOINTS = {
  mobileMaxPx: 767,
  mobileQuery: "(max-width: 767px)",
} as const;

export const PRELOADER = {
  from: 0,
  to: 100,
  digits: 3,
  countSeconds: 2.2,
  exitSeconds: 1.1,
  ease: "power3.out",
  exitEase: "expo.inOut",
  dust: {
    desktop: 3200,
    mobile: 1400,
    sampleStep: 3,
    probePx: 100,
    lineHeight: 1.2,
    alphaThreshold: 128,
    exitOverlap: 0.2,
    wordWidth: { desktop: 0.62, mobile: 0.86 },
    particleSize: 1.6,
    maxDelay: 0.45,
    scatter: 0.6,
    wind: { x: 1.9, y: -0.35, turbulence: 0.25 },
  },
} as const;

export const PARTICLES = {
  modelUrl: null as string | null,
  imageUrl: "/images/shoe/haldi.webp" as string | null,
  imageAlt: "KHAAK Monsoon 01 sneaker in Haldi: turmeric suede overlays on off-white canvas, speckled sole, gum outsole.",
  image: {
    sampleWidth: 720,
    depth: 0.05,
    alphaMin: 0.5,
    base: 0.05,
    edge: 2.4,
    dark: 1.1,
    darkGamma: 1.7,
    accentHue: [30, 55] as const,
    accentSat: 0.45,
    accentLum: [0.3, 0.8] as const,
  },
  cursorLabel: "Blow",
  count: { desktop: 60000, mobile: 20000 },
  camera: { fov: 30, z: 12 },
  fit: {
    desktop: { width: 0.92, maxHeight: 0.84, x: 0.02, y: -0.05 },
    mobile: { width: 0.92, maxHeight: 0.9, x: 0, y: 0 },
  },
  shoeAspect: 2.0,
  depth: 0.14,
  placeholder: {
    widthUnits: 520,
    surface: 0.5,
    contour: 0.27,
    detail: 0.19,
    spread: 2.4,
    laceSpread: 1.2,
    detailDepth: 0.9,
    upperDepth: 0.8,
  },
  pointSize: { desktop: 2.1, mobile: 2.4 },
  sim: {
    radius: 0.16,
    force: 0.018,
    spring: 0.035,
    damping: 0.86,
    swirl: 0.6,
    swirlFreq: 3.2,
    sleepEpsilon: 0.00002,
  },
  gust: { strength: 0.12, seconds: 0.6, base: 0.4, lift: 0.6, liftBias: 0.3, event: "khaak:gust" },
  jitter: 0.004,
} as const;

export const REVEAL = {
  fromYPercent: 110,
  seconds: 1.1,
  stagger: 0.07,
  ease: "power3.out",
  start: "top 80%",
} as const;

export const CURSOR = {
  fineQuery: "(hover: hover) and (pointer: fine)",
  followSeconds: 0.35,
  ease: "power3.out",
  targets: "a, button, input, label, select, [data-cursor]",
} as const;

export const BACKDROP_WORD = "ख़ाक";

export const SHOE_IMAGES = {
  dir: "/images/shoe",
  ext: "webp",
  small: "-800",
  width: 1600,
  height: 793,
} as const;

export const TAKEOVER = {
  pinPercent: 300,
  sweepSeconds: 0.7,
  sweepEase: "expo.inOut",
  spinSeconds: 0.7,
  spinOutEase: "power2.in",
  spinInEase: "power3.out",
  spinScale: 0.92,
  snapSeconds: 0.5,
  themeEvent: "khaak:theme",
} as const;

export type SectionDef = {
  id: string;
  code: string;
  label: string;
  theme: ThemeName;
  headline: string;
  accent: string;
  body: string;
  assets: readonly string[];
  release: "v1" | "later";
};

export const SECTIONS: readonly SectionDef[] = [
  {
    id: "storefront",
    code: "01",
    label: "Storefront",
    theme: "kaajal",
    headline: "BUILT IN DUST.",
    accent: "tested in rain.",
    body: "A small store on a flooded street at dusk. Scroll, and the door opens.",
    assets: ["A4 storefront frames"],
    release: "v1",
  },
  {
    id: "hero",
    code: "02",
    label: "Monsoon 01",
    theme: "dust",
    headline: "WALK THROUGH",
    accent: "monsoon.",
    body: "A waterproof everyday sneaker for streets that flood. Built in dust. Tested in rain.",
    assets: ["A2 shoe.glb"],
    release: "v1",
  },
  {
    id: "layers",
    code: "03",
    label: "Every layer",
    theme: "dust",
    headline: "EVERY LAYER,",
    accent: "on show.",
    body: "Upper, membrane, midsole, outsole, insole. Scroll to take it apart.",
    assets: ["A2 shoe.glb with parts", "or A3 exploded frames"],
    release: "v1",
  },
  {
    id: "colorways",
    code: "04",
    label: "Colorways",
    theme: "haldi",
    headline: "ONE SCROLL.",
    accent: "new street.",
    body: "Four colorways. Each one turns the whole street a new colour.",
    assets: ["A1 four masters"],
    release: "v1",
  },
  {
    id: "rain-test",
    code: "05",
    label: "Rain test",
    theme: "baarish",
    headline: "DUST IN.",
    accent: "rain out.",
    body: "Puddles, potholes, perfectly dry. Drag to compare.",
    assets: ["A5 before.png", "A5 after.png"],
    release: "v1",
  },
  {
    id: "sketch",
    code: "06",
    label: "Sketch to shoe",
    theme: "dust",
    headline: "WE DREW IT.",
    accent: "you walk in it.",
    body: "Ink on paper first. Move the lens to see what it became.",
    assets: ["A6 sketch.png"],
    release: "later",
  },
  {
    id: "streets",
    code: "07",
    label: "Streets",
    theme: "dust",
    headline: "FOUR CITIES.",
    accent: "one monsoon.",
    body: "Mumbai, Delhi, Bengaluru, Kolkata. Shot in the rain.",
    assets: ["A7 city_01 to city_08"],
    release: "later",
  },
  {
    id: "walked",
    code: "08",
    label: "Walked in KHAAK",
    theme: "mitti",
    headline: "WALKED IN",
    accent: "khaak.",
    body: "Puddles, rooftops, chai stalls, metro platforms. Drag to spin.",
    assets: ["A8 walked_01 to walked_12"],
    release: "later",
  },
  {
    id: "drop",
    code: "09",
    label: "Drop 01",
    theme: "kaajal",
    headline: "DROP",
    accent: "01.",
    body: "Monsoon 01 lands before the first rain. Pick your size and join the list.",
    assets: [],
    release: "v1",
  },
] as const;

export const FOOTER_WORDS = ["PUDDLES.", "POTHOLES.", "PERFECTLY DRY."] as const;

export const DROP = {
  date: "2027-06-01T10:00:00+05:30",
  dateLabel: "1 June 2027, 10:00 IST",
  tickMs: 1000,
  units: [
    { label: "Days", ms: 86_400_000, mod: 1000 },
    { label: "Hrs", ms: 3_600_000, mod: 24 },
    { label: "Min", ms: 60_000, mod: 60 },
    { label: "Sec", ms: 1000, mod: 60 },
  ],
  copy: {
    countdown: "Time until the drop",
    sizes: "UK size",
    email: "Email",
    placeholder: "you@example.com",
    submit: "Join the waitlist",
    note: "Concept site. Nothing is sent or stored.",
    sizeError: "Pick a size first.",
    emailError: "Enter a valid email address.",
    done: "You are on the list for UK size",
    doneNote: "This is a concept, so nothing was sent.",
  },
} as const;

export const FALLING = {
  gravity: 1,
  restitution: 0.25,
  friction: 0.4,
  frictionAir: 0.012,
  chamfer: 0.22,
  wall: 400,
  dropGap: 1.3,
  spin: 0.5,
  pushRadius: 160,
  pushForce: 0.0012,
  shake: 22,
  shakeSpin: 0.12,
  maxDeltaMs: 32,
  nearMargin: "0px 0px 30% 0px",
  startThreshold: 0.35,
  resizeMs: 250,
  label: "Push",
  shakeLabel: "Shake the street",
} as const;
