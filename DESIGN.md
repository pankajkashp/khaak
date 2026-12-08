# KHAAK — Design system

Direction: monsoon street-editorial. Warm, earthy, wide type, big confident words, product always the hero. Light theme by default (dust), not another dark luxury site.

## Colors (5 only)
| Token | Hex | Use |
|---|---|---|
| dust | #E8DFD0 | default background |
| soot | #141311 | text, KAAJAL theme background |
| haldi | #F2B11B | accent, HALDI theme |
| mitti | #9C4224 | MITTI theme (darkened from #B5532E so text passes AA) |
| baarish | #1F3E4A | BAARISH theme, deep sections |

Theme map for S4 (background / text / giant word):
- HALDI: haldi / soot / soot at 12%
- MITTI: mitti / dust / dust at 14%
- BAARISH: baarish / dust / haldi at 20%
- KAAJAL: soot / dust / mitti at 30%
Text on haldi is always soot. Check every pair for WCAG AA before shipping.

## Type
- Display: Panchang (Fontshare, Indian Type Foundry), weights 700 and 800, uppercase, tracking -0.01em, wide.
- Accent: Sentient italic (Fontshare) for one or two words per section.
- Body: Switzer 400/500 (Fontshare).
- Labels, specs, counters: Martian Mono 400 (Google Fonts), uppercase, tracking 0.12em.
- Devanagari words: Tiro Devanagari Hindi (Google Fonts), only as large graphic words.
Banned: Inter, Roboto, Poppins, Montserrat, Space Grotesk.
Scale: display 15vw / 9vw / 64px, h2 48px, body 17px, label 11px.

## Motion
- Lenis smooth scroll, GSAP ScrollTrigger for pins and scrubs.
- Easing: power3.out for entries, expo.inOut for theme takeovers. No bounce, no fade-up on everything.
- Headlines: split into lines, reveal through a mask. Numbers count once. Specs type in with a mono flicker.
- Theme change: background color sweeps from the shoe outward as a circle (clip-path), 700 ms.
- Cursor: a small dust ring. It grows over interactive things and shows a label (DRAG, POUR, OPEN).

## Effects library (from the reference video)
1. Particle object that scatters under the cursor and re-forms (S0, S2)
2. Exploded parts on scroll (S3)
3. Scroll spin that re-themes the page (S4)
4. Cursor lens reveal of a hidden layer (S5 lens version, S6)
5. Jelly scroll grid (S7)
6. Photo ribbon cylinder, drag to spin (S8)
7. Falling physics type (S9)

## Components
Spec box: 1px line border in the current text color at 30%, mono label + value, no radius, no shadow.
Buttons: rectangle, no radius, Panchang 14px uppercase. Primary = haldi with soot text.
Size picker: mono numbers in a row, selected = filled.
Nav: wordmark left, 3 links, cart count right. Turns solid after the hero.

## Mobile (designed, not shrunk)
Particles 20,000 points. S3 becomes a vertical stack with swipe. S4 changes theme by tapping colorway dots. Slider is full-width drag. Ribbon becomes a swipe carousel. Physics footer becomes a simple stacked reveal.

## Performance budget
First load 2.5 MB or less without 3D. GLB 2 MB or less (Draco), textures KTX2. Storefront frames: desktop 8 MB, mobile 5 MB WebP. LCP under 2.5 s. Reduced motion: no particles, static images, instant theme change.
