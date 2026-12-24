import type { ThemeName } from "./theme";

export const SITE = {
  name: "KHAAK",
  title: "KHAAK MONSOON 01 — Built in dust. Tested in rain.",
  description:
    "KHAAK MONSOON 01 is a waterproof everyday sneaker for Indian streets: dust in summer, flooded roads in the monsoon. A concept brand.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  locale: "en_IN",
  credit: { by: "Developed by", name: "Pankaj", heart: "with love" },
  concept: "KHAAK is a fictional brand. This site is a design concept. Nothing here is for sale.",
} as const;

export const PRODUCT = {
  name: "MONSOON 01",
  price: "Rs 7,499",
  promise: "Built in dust. Tested in rain.",
  sizes: ["6", "7", "8", "9", "10", "11"],
} as const;

export const SPECS = [
  { label: "Weight", value: "340 g (UK 8)" },
  { label: "Price", value: PRODUCT.price },
] as const;

export const NAV = {
  links: [
    { label: "Monsoon 01", href: "#hero" },
    { label: "Layers", href: "#layers" },
    { label: "Streets", href: "#streets" },
  ],
  cartCount: 0,
  clearOver: [
    { id: "storefront", theme: "kaajal", still: true },
    { id: "city-walk", theme: "kaajal", still: false },
  ],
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
  mobileQuery: "(max-width: 1023px)",
  portraitQuery: "(max-width: 1023px), (max-aspect-ratio: 1/1)",
  uprightQuery: "(max-aspect-ratio: 1/1)",
  calmQuery: "(max-width: 1023px), (prefers-reduced-motion: reduce)",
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
  still: { src: "/images/shoe/dust.webp", width: 900, height: 437 },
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

export const STOREFRONT = {
  scrollScreens: 3.6,
  coarseStep: 16,
  parallel: 6,
  buffer: { ahead: 12, behind: 5, anchor: 16, decoders: 3, idleMs: 4000, blendSteps: 12, settleMs: 120, settleEase: 0.25, settleSnap: 0.02 },
  rain: {
    fadeFrom: 0.46,
    fadeTo: 0.7,
    slant: 0.07,
    layers: [
      { count: 90, length: 0.035, speed: 0.95, width: 0.8, alpha: 0.2 },
      { count: 48, length: 0.07, speed: 1.35, width: 1.1, alpha: 0.24 },
      { count: 14, length: 0.15, speed: 2, width: 1.7, alpha: 0.13 },
    ],
    mobileShare: 0.55,
    splash: { count: 26, top: 0.8, seconds: 0.5, radius: 0.011, squash: 0.3, alpha: 0.4, width: 1 },
  },
  copyOut: 0.22,
  hintOut: 0.05,
  fadeFrom: 0.93,
  hint: "Scroll to walk in",
  alt: "A KHAAK store glowing at the end of a wet lane at dusk, with a striped awning, a tea stall and people under umbrellas.",
} as const;

export const LAYERS = {
  dir: "/images/layers",
  scrollScreens: 5,
  scrub: 0.5,
  explodeEnd: 0.14,
  collapseStart: 0.88,
  dim: 0.32,
  focusSeconds: 0.35,
  ease: "power3.out",
  flicker: { charMs: 24, glyphs: "01/-+*" },
  aspect: 1600 / 793,
  parts: [
    { id: "upper", name: "Upper", spec: "Waxed canvas, raw-edge suede", line: "Dust brushes off. Rain runs off.", offset: -0.5, anchor: 0.3, z: 5 },
    { id: "membrane", name: "Membrane", spec: "3-layer waterproof", line: "Three thin plies. No way in for the flood.", offset: -0.14, anchor: 0.56, z: 4 },
    { id: "insole", name: "Insole", spec: "Lift-out footbed", line: "Pull it out. Dry it on the balcony.", offset: 0.08, anchor: 0.75, z: 3 },
    { id: "midsole", name: "Midsole", spec: "28 mm rebound foam", line: "Speckled like the street. Softer than it.", offset: 0.22, anchor: 0.82, z: 2 },
    { id: "outsole", name: "Outsole", spec: "4 mm siped rubber", line: "Cut to push water out and hold the road.", offset: 0.38, anchor: 0.92, z: 1 },
  ],
  alt: "Monsoon 01 taken apart: upper, waterproof membrane, insole, speckled midsole and gum outsole.",
} as const;

export const RAIN_TEST = {
  before: { src: "/images/rain/before.webp", label: "Plain canvas", alt: "A plain grey canvas sneaker in a puddle, soaked and dark with water." },
  after: { src: "/images/rain/after.webp", label: "Khaak", alt: "Monsoon 01 in Haldi in the same puddle, water beading on a dry upper." },
  width: 1600,
  height: 1200,
  start: 50,
  min: 0,
  max: 100,
  step: 5,
  cursorLabel: "Pour",
  sliderLabel: "Compare plain canvas with KHAAK in the rain",
  pourLabel: "Pour water",
  waterline: 0.58,
  ripple: { seconds: 1.5, radius: 0.13, squash: 0.28, rings: 3, gap: 0.16, width: 2, spacingPx: 34, limit: 40, pour: 14, pourGapMs: 70 },
} as const;

export const SKETCH = {
  src: "/images/sketch/sketch.webp",
  render: "/images/shoe/haldi.webp",
  alt: "Ink design sketch of the Monsoon 01 sneaker. The lens shows the finished shoe in turmeric suede.",
  lens: { desktop: 170, mobile: 92 },
  start: { x: 0.42, y: 0.55 },
  keyStep: 0.06,
  followSeconds: 0.45,
  ease: "power3.out",
  cursorLabel: "Look",
  reveal: "Show the shoe",
  hide: "Show the sketch",
  hint: "Move the lens, drag it, or use the arrow keys.",
} as const;

export const STREETS = {
  dir: "/images/streets",
  width: 960,
  height: 1200,
  bend: { desktop: 0.05, mobile: 0.02 },
  skew: 0.005,
  drift: { desktop: [0.05, -0.09, 0.1, -0.05], mobile: [0.03, -0.05] },
  maxVelocity: 2400,
  settleSeconds: 0.7,
  ease: "power3.out",
  shots: [
    { id: "city_01", city: "Mumbai", note: "Sea face, dusk", alt: "Haldi pair on a wet road, blurred towers and street lamps behind." },
    { id: "city_02", city: "Delhi", note: "Old gate, first light", alt: "Mitti pair in front of a blurred stone archway in light rain." },
    { id: "city_03", city: "Bengaluru", note: "Under the metro", alt: "Haldi pair at an angle in a puddle below a metro viaduct." },
    { id: "city_04", city: "Kolkata", note: "River bridge, late", alt: "Baarish pair at night with a steel bridge in the distance." },
    { id: "city_05", city: "Mumbai", note: "Last train home", alt: "Back view of the Haldi pair, KHAAK pressed into the heel." },
    { id: "city_06", city: "Delhi", note: "Evening downpour", alt: "Close view of the Kaajal pair on wet stone at dusk." },
    { id: "city_07", city: "Bengaluru", note: "Two for the road", alt: "Mitti and Haldi pairs side by side in the rain." },
    { id: "city_08", city: "Kolkata", note: "Riverside, noon", alt: "Inner side of the Haldi pair on a flooded riverside path." },
  ],
} as const;

export const WALK = {
  id: "city-walk",
  dir: "/images/walk",
  label: "Jump to a city",
  hint: "Keep scrolling. The shoe keeps walking.",
  scrollScreens: 5,
  opening: "9% 7%",
  jumpSeconds: 1.8,
  holds: { start: 0.05, end: 0.07 },
  strides: { desktop: 2, mobile: 2 },
  restPhase: 0.08,
  gait: { stance: 0.62, landing: 0.16, leaving: 0.72, strike: 13, push: 30, lift: 0.3 },
  pivot: { heel: "84%", toe: "24%" },
  shadeFade: 1.8,
  parallax: { scenery: 0.35, near: 0.28, name: 0.62 },
  plates: { width: 2080, height: 1080 },
  feet: [
    { id: "far", offset: 0.5 },
    { id: "near", offset: 0 },
  ],
  splash: { near: 0.02, far: -0.03 },
  lean: { perPx: 0.00009, max: 0.3, seconds: 0.6 },
  rain: {
    fadeFrom: 1,
    fadeTo: 2,
    slant: -0.05,
    sway: 0.35,
    layers: [
      { count: 80, length: 0.04, speed: 1, width: 0.8, alpha: 0.24 },
      { count: 46, length: 0.08, speed: 1.45, width: 1.2, alpha: 0.26 },
      { count: 16, length: 0.17, speed: 2.1, width: 1.8, alpha: 0.14 },
    ],
    mobileShare: 0.55,
    splash: { count: 34, top: 0.74, seconds: 0.5, radius: 0.012, squash: 0.28, alpha: 0.45, width: 1 },
  },
  cities: [
    { id: "mumbai", name: "Mumbai", devanagari: "मुंबई", shoe: "haldi", note: "Sea face, dusk", size: 13.6, light: 0.94, sole: 0.955, alt: "Mumbai sea face at dusk: towers across the bay, street lamps, a black and yellow taxi on a wet road." },
    { id: "delhi", name: "Delhi", devanagari: "दिल्ली", shoe: "mitti", note: "Old gate, first light", size: 16.4, light: 0.96, sole: 0.955, alt: "An old red sandstone gate in Delhi at first light, bulbs strung over a wet square, a cyclist under an umbrella." },
    { id: "bengaluru", name: "Bengaluru", devanagari: "बेंगलुरु", shoe: "baarish", note: "Under the metro", size: 9.4, light: 0.95, sole: 0.955, alt: "A lit metro train crossing a viaduct in Bengaluru, an auto rickshaw waiting on the flooded road." },
    { id: "kolkata", name: "Kolkata", devanagari: "कोलकाता", shoe: "kaajal", note: "River bridge, late", size: 11.8, light: 1.12, sole: 0.985, alt: "Kolkata at night: a steel bridge lit with bulbs, a red and cream tram and a yellow taxi in the rain." },
  ],
} as const;

export const WALKED = {
  dir: "/images/walked",
  size: 720,
  tilt: -6,
  wave: 0.09,
  gap: 1.06,
  perspective: 3.2,
  backDim: 0.42,
  dragDegPerPx: 0.22,
  friction: 0.94,
  restVelocity: 0.01,
  scrollDeg: 150,
  keySeconds: 0.6,
  ease: "power3.out",
  calmCount: 6,
  cursorLabel: "Drag",
  previous: "Previous",
  next: "Next",
  region: "Photo ribbon. Use the left and right arrow keys to spin.",
  shots: [
    { id: "walked_01", place: "Chai stall", alt: "Haldi pair by a chai stall at night." },
    { id: "walked_02", place: "Rooftop", alt: "Baarish pair on a wet rooftop, washing on the line." },
    { id: "walked_03", place: "Metro", alt: "Haldi pair on a metro platform." },
    { id: "walked_04", place: "Beach", alt: "Mitti pair on wet sand at sunset." },
    { id: "walked_05", place: "College corridor", alt: "Kaajal pair in an arched corridor." },
    { id: "walked_06", place: "Sea face", alt: "Heel of the Haldi pair by the sea face at night." },
    { id: "walked_07", place: "Rooftop, dusk", alt: "Close view of the Haldi pair on a rooftop at dusk." },
    { id: "walked_08", place: "Second chai", alt: "Kaajal pair by a chai stall at dusk." },
    { id: "walked_09", place: "Last metro", alt: "Mitti pair on a metro platform at night." },
    { id: "walked_10", place: "Beach, storm", alt: "Inner side of the Haldi pair on a stormy beach." },
    { id: "walked_11", place: "Corridor, late", alt: "Baarish pair in an arched corridor at dusk." },
    { id: "walked_12", place: "Bridge", alt: "Haldi and Baarish pairs near a river bridge at dawn." },
  ],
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
  calm?: { headline?: string; body?: string };
};

export const SECTIONS: readonly SectionDef[] = [
  {
    id: "storefront",
    code: "01",
    label: "Storefront",
    theme: "kaajal",
    headline: "BUILT IN DUST.",
    accent: "tested in rain.",
    body: "Dusk, a wet lane, one lit store. Scroll, and the doors open.",
    calm: { body: "Dusk, a wet lane, one lit store. Come in out of the rain." },
  },
  {
    id: "hero",
    code: "02",
    label: "Monsoon 01",
    theme: "dust",
    headline: "WALK THROUGH",
    accent: "monsoon.",
    body: "A waterproof everyday sneaker for streets that flood. Built in dust. Tested in rain.",
  },
  {
    id: "layers",
    code: "03",
    label: "Every layer",
    theme: "dust",
    headline: "EVERY LAYER,",
    accent: "on show.",
    body: "Upper, membrane, midsole, outsole, insole. Scroll to take it apart.",
    calm: { body: "Five layers between you and the flood. Tap one to single it out." },
  },
  {
    id: "colorways",
    code: "04",
    label: "Colorways",
    theme: "haldi",
    headline: "ONE SCROLL.",
    accent: "new street.",
    body: "Four colorways. Each one turns the whole street a new colour.",
    calm: { headline: "ONE TAP." },
  },
  {
    id: "rain-test",
    code: "05",
    label: "Rain test",
    theme: "baarish",
    headline: "DUST IN.",
    accent: "rain out.",
    body: "Puddles, potholes, perfectly dry. Drag to compare.",
  },
  {
    id: "sketch",
    code: "06",
    label: "Sketch to shoe",
    theme: "dust",
    headline: "WE DREW IT.",
    accent: "you walk in it.",
    body: "Ink on paper first. Move the lens to see what it became.",
    calm: { body: "Ink on paper first. Drag across it to see what it became." },
  },
  {
    id: "streets",
    code: "07",
    label: "Streets",
    theme: "dust",
    headline: "FOUR CITIES.",
    accent: "one monsoon.",
    body: "Mumbai, Delhi, Bengaluru, Kolkata. Rendered in the rain.",
  },
  {
    id: "walked",
    code: "08",
    label: "Walked in KHAAK",
    theme: "mitti",
    headline: "WALKED IN",
    accent: "khaak.",
    body: "Puddles, rooftops, chai stalls, metro platforms. Drag to spin.",
    calm: { body: "Puddles, rooftops, chai stalls, metro platforms." },
  },
  {
    id: "drop",
    code: "09",
    label: "Drop 01",
    theme: "kaajal",
    headline: "DROP",
    accent: "01.",
    body: "Monsoon 01 lands before the first rain. Pick your size and join the list.",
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
