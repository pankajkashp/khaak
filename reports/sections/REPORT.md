# City walk and polish

1. S7: new full-screen walk through Mumbai, Delhi, Bengaluru and Kolkata. The shoe changes colour where the city edge crosses it.
2. S7: four rendered cities, two layers each, 0.7 MB in total. Live rain leans with scroll speed. Buttons jump to a city.
3. S7: the jelly grid stays below the walk, its columns now drift at different speeds.
4. S4: a 3D shoe was tried and removed on review. The section is back to the photo version, unchanged from the last commit.
5. S4: scroll, colour dots and arrow keys change the colour, as before.
6. Footer: "Developed by Pankaj" with a heart.
7. Fixed: the nav overlapped the hero text. It is now clear only over the storefront and the walk.
8. Fixed: the cursor label stayed on after scrolling away.
9. Checks: 83 of 83 pass: desktop, mobile, reduced motion, plus layout checks at 320, 360, 430, 768, 844 (landscape) and 1024 px. The whole mobile page was also viewed in WebKit (Safari's engine) on this Mac.
10. Lighthouse has not been rerun since the mobile rebuild. Mobile page weight on the local build: 0.8 MB at first load, 2.4 MB after scrolling the whole page.
11. Frame time on S7: median 16.7 ms, also with a 4x slower CPU.
12. Contrast in the walk: small labels 5.1 or higher. City names 3.0 or higher (large text needs 3). The decorative Devanagari drops to 2.5 where it crosses the metro train.
13. Mobile (under 1024 px) is a separate light version: no preloader, WebGL, film frames, smooth-scroll script or pinned scroll. Layers are shown open with a list, cities are four cards, community photos are a grid. The page is 10,000 px tall instead of 17,700.
14. Fixed: `next dev` blocked phones on the same Wi-Fi, so no script ran there. `next.config.ts` now allows this computer's own network addresses. S3 still uses photo layers, no 3D model.
15. Not tested: a real phone, the Safari app, Firefox. Not done: Vercel deploy.

| Checklist | Result |
|---|---|
| 1. Clear point of view | Pass |
| 2. Type pairing | Pass |
| 3. Only the 5 colors | Pass for the interface, images have natural tones |
| 4. Clear hierarchy | Pass |
| 5. Only our imagery | Pass |
| 6. Purposeful motion | Pass |
| 7. Mobile designed separately | Pass |
| 8. Fast, accessible, semantic | Pass on the local build |
