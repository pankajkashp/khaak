# CLAUDE.md — KHAAK

Read BRIEF.md and DESIGN.md before any work. They are final. Do not change the concept, colors or fonts.

## Stack
Next.js App Router, TypeScript, Tailwind (tokens from DESIGN.md only), three, @react-three/fiber, @react-three/drei, @react-three/postprocessing (light use), GSAP + ScrollTrigger, Lenis, matter-js (S9 only), next/font (local Fontshare files in /public/fonts), Vercel.

## Rules
- No code comments. No inline colors. No magic numbers in components: put them in /lib/config.ts.
- One phase at a time. After each phase: a 15-line report, a Playwright screenshot of desktop and mobile, and the 8-point checklist result.
- 3D: one shared Canvas, frameloop "demand" outside active scenes, dpr capped at 1.5, pause scenes that are off screen.
- Every interactive effect needs keyboard and touch support and a reduced-motion fallback.
- Semantic HTML, real meta tags, alt text, focus states, AA contrast in all 4 themes.
- Skills (UI UX Pro Max, frontend-design) are for checks, spacing and accessibility only. Style comes from DESIGN.md.
- Use Context7 for current docs of R3F, drei, GSAP and Lenis.

## Folder structure
app/ (page, layout) · components/sections/S0-S9 · components/three/ (Particles, ExplodedShoe, SpinShoe, Ribbon) · components/ui/ · lib/ (config, theme, frames) · public/ (fonts, frames, models, images)

## Acceptance checklist (every phase)
1. Point of view is clear and consistent
2. Type pairing from DESIGN.md only
3. Only the 5 colors
4. Clear primary, secondary, tertiary in each section
5. Only our generated imagery
6. Motion is scroll-driven or cursor-driven and purposeful
7. Mobile layout designed separately
8. Fast, accessible, semantic
