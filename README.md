# KHAAK — Monsoon 01

A concept showcase site for KHAAK, a fictional Indian sneaker brand. **Built in dust. Tested in rain.**

KHAAK is not a real brand and nothing here is for sale. The site exists as a design and motion study.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS v4 · three.js + @react-three/fiber + drei · GSAP + ScrollTrigger · Lenis · matter-js · Vercel

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Script | What it does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run check` | Interaction checks and section screenshots: desktop, mobile, reduced motion (run `npm run start -- -p 3123` first) |
| `npm run assets` | Rebuild derived images, stills and storefront frames from `assets-src/` (needs Google Chrome) |
| `npm run shots` | Build, then save desktop and mobile screenshots with Playwright |

## Structure

```
app/                  layout (fonts, meta), page (section order), globals.css (design tokens)
components/
  sections/           S0 Preloader … S9 Drop, one file per section
  three/              SharedCanvas (one Canvas for the page), HeroStage, Particles
  ui/                 CityWalk, Nav, SmoothScroll (Lenis), Cursor, RevealHeading, SectionShell, Button, SpecBox …
lib/
  config.ts           every number, copy line and setting
  theme.ts            the 5 themes and 4 colorways
  shoe.ts             point clouds from the master image, a GLB or a placeholder
  dustSim.ts          particle simulation (wind, spring, gust)
  motion.ts           GSAP registration, reduced-motion and media-query hooks
  frames.ts           frame-sequence helpers for the storefront scrub
  gait.ts             walking steps for S7
public/
  fonts/              Panchang, Sentient, Switzer (Fontshare)
  images/shoe/        product cutouts
  images/             layers, rain, sketch, streets, walk, walked
  frames/store/       144 storefront frames, desktop and mobile
scripts/
  shoot.mjs           Playwright screenshots
  check.mjs           interaction checks per section
  derive.mjs          layers, sketch, wet and dry shoes from the master image
  render.mjs, studio/ offline three.js renderer for the storefront, city walk, streets and ribbon images
reports/              screenshots per phase
```

## Docs

- [BRIEF.md](BRIEF.md): concept, copy and the S0–S9 scroll flow
- [DESIGN.md](DESIGN.md): colours, type, motion, mobile and performance budget
- [ASSETS.md](ASSETS.md): how each image, video and 3D asset is made
- [PROMPTS.md](PROMPTS.md): asset prompts and build phases

## Status

| Phase | Scope | State |
|---|---|---|
| 0 | Setup, tokens, fonts, nav | Done |
| 1 | S0 dust preloader, S2 particle hero | Done |
| 2 | S1 storefront scrub | Done with rendered frames, AI video can replace them |
| 3 | S3 exploded layers | Done with layers cut from the master image, no GLB |
| 4 | S4 colorway takeover | Done (image spin) |
| 5 | S5 rain test, S9 drop and physics footer | Done |
| 6 | S6 sketch lens, S7 city walk and jelly grid, S8 ribbon | Done with rendered stills |
| 7 | Mobile, performance, reduced motion | Done. Under 1024 px the site is a separate light version: no preloader, no WebGL, no pinned scroll |
| 7b | Deploy to Vercel | To do |

To use the AI storefront video: export it as numbered WebP files into `public/frames/store/desktop` and `mobile`, then set `count` and the frame sizes in `lib/frames.ts`. The rain is drawn live on top, so export the video without heavy rain streaks.

## Credits

Fonts: Panchang, Sentient and Switzer by Indian Type Foundry via Fontshare; Martian Mono and Tiro Devanagari Hindi via Google Fonts. The shoe images are AI-generated for this concept. The storefront, street and ribbon scenes are 3D renders made from them.
