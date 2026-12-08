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
| `npm run shots` | Build, then save desktop and mobile screenshots with Playwright |

## Structure

```
app/                  layout (fonts, meta), page (section order), globals.css (design tokens)
components/
  sections/           S0 Preloader … S9 Drop, one file per section
  three/              SharedCanvas (one Canvas for the page), HeroStage, Particles
  ui/                 Nav, SmoothScroll (Lenis), Cursor, RevealHeading, SectionShell, Button, SpecBox …
lib/
  config.ts           every number, copy line and setting
  theme.ts            the 5 themes and 4 colorways
  shoe.ts             point clouds from the master image, a GLB or a placeholder
  dustSim.ts          particle simulation (wind, spring, gust)
  motion.ts           GSAP registration, reduced-motion and media-query hooks
  frames.ts           frame-sequence helpers for the storefront scrub
public/
  fonts/              Panchang, Sentient, Switzer (Fontshare)
  images/shoe/        product cutouts
  models/             shoe.glb (when ready)
scripts/shoot.mjs     Playwright screenshots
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
| 0 | Setup, tokens, fonts, nav, empty sections | Done |
| 1 | S0 dust preloader, S2 particle hero | Done |
| 2 | S1 storefront scrub | Waiting for video |
| 3 | S3 exploded layers | Waiting for shoe.glb |
| 4 | S4 colorway takeover | Done (image spin, 3D spin after shoe.glb) |
| 5 | S9 drop and physics footer | Done |
| 5b | S5 rain test | Waiting for before/after images |
| 6 | S6 sketch, S7 streets, S8 ribbon | If time |
| 7 | Mobile pass, performance, deploy | Last |

## Credits

Fonts: Panchang, Sentient and Switzer by Indian Type Foundry via Fontshare; Martian Mono and Tiro Devanagari Hindi via Google Fonts. Product imagery is AI-generated for this concept.
