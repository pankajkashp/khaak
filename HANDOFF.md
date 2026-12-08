# KHAAK — Handoff (paste at the start of the new chat)

I am building a showcase concept site for a hypothetical Indian sneaker brand, KHAAK (product: MONSOON 01). Goal: an Awwwards-level, fully animated product site that beats my earlier sites (NOIR&GLOSS car detailing, a real-estate idea, and a 3D video-editor portfolio). I generate AI images and video. Claude Code (Opus) builds.

Reply style: short Hinglish, full info. Tell me per step: what you do, what I create, when it is done.

Files in the project root: BRIEF.md (concept, copy, flow S0-S9), DESIGN.md (colors, fonts, motion, effects, mobile, budget), CLAUDE.md (stack and rules), PROMPTS.md (asset prompts and phase prompts).
Design canvas: https://claude.ai/artifact/4U6kgu6wuNyffN6b42NthF (6 boards: hero, layers, colorway takeover, rain test, drop, mobile)
References: the "10 website effects AI won't add unless you ask" video (particle statue, cursor reveal, falling type, exploded parts, jelly scroll, theme-changing product spin, photo ribbon) and The $10K Checklist (8 points).

## Locked decisions
- Light earthy theme (dust #E8DFD0, soot #141311, haldi #F2B11B, mitti #9C4224, baarish #1F3E4A)
- Fonts: Panchang (display), Sentient italic (accent), Switzer (body), Martian Mono (labels), Tiro Devanagari Hindi (graphic words)
- Stack: Next.js, TS, Tailwind, R3F + drei, GSAP + ScrollTrigger, Lenis, matter-js, Vercel
- v1 = S0 preloader, S1 storefront scrub, S2 particle hero, S3 exploded layers, S4 colorway takeover, S5 rain test slider, S9 drop + physics footer. S6-S8 later.
- Brand is fictional and marked "concept" in the footer.

## Step plan
| Step | Claude Code | Me | Done when |
|---|---|---|---|
| 0 | Phase 0 setup | Generate A1 masters and get the GLB (A2) | Sections render in order |
| 1 | S0 + S2 particles | Give shoe.glb | Particles react to cursor at 60 fps |
| 2 | S1 storefront | Give A4 frames | Door scrub smooth on scroll |
| 3 | S3 exploded | Give A3 frames if needed | Each layer stops with specs |
| 4 | S4 takeover | 4 masters | 4 themes pass AA |
| 5 | S5 + S9 | A5 before/after | Slider and physics work |
| 6 | S6-S8 | A6-A8 | Optional |
| 7 | Mobile, perf, deploy | Test on my phone | Lighthouse mobile 80+ |
