# PROMPTS.md — KHAAK

## Part A: Assets I generate

Golden rule: make the MASTER image first. Every other image and video uses it as the reference so the shoe never changes shape.

### A0 Art direction (paste before every image prompt)
Premium sneaker campaign photography, Indian monsoon street mood, warm earthy palette of dust beige, turmeric yellow, clay red, storm blue and soot black, soft directional light, real materials, shallow depth of field, no text, no logos, no brand marks, photorealistic, 4K.

### A1 Master shoe (master_haldi.png, 3:2, plain dust-beige studio background)
A low-top waterproof everyday sneaker, original design: seamless knit upper with a subtle woven grid, a matte waterproof film over the toe, chunky but clean 28 mm foam midsole with a sculpted side wall, gum-and-black siped rubber outsole, flat laces, pull tab at the heel. Turmeric yellow upper, off-white midsole. Exact side profile facing left, centered, soft floor shadow.
Then same prompt with the reference image for: master_mitti.png (clay red), master_baarish.png (storm blue), master_kaajal.png (soot black). Same angle, same lighting.

### A2 3D model (shoe.glb)
Option 1 (best for S3): buy or download a generic, unbranded sneaker GLB with separate parts (upper, sole, insole, laces). Check the licence allows commercial use. Recolor it in code.
Option 2: image-to-3D (Meshy, Tripo or Rodin) from master_haldi.png. This gives one mesh: fine for S2 particles and S4 spin. Then S3 uses A3 frames instead.

### A3 Exploded view (only if the GLB is one mesh)
Start frame: master_haldi.png. End frame: "the same sneaker in an exploded technical view, layers floating apart vertically with even gaps: knit upper on top, thin translucent membrane, foam midsole, rubber outsole, insole, laces; same angle and light, dust-beige background". Image-to-video between them, 5 s, slow, locked camera. Export frames.

### A4 Storefront (store_start.png, store_end.png, 16:9 and 9:16)
Start: a small minimal sneaker store on an Indian city street at dusk in heavy monsoon rain, glass front and a glass door, warm light inside, wet road reflecting signs, puddles, no text on signs. Camera at eye level across the street.
End: inside the store, one sneaker on a concrete plinth under a single warm spotlight, rain visible through the glass behind.
Video: "camera walks slowly across the wet street, the glass door swings open, camera moves inside and stops in front of the plinth", 6 s, steady, no cuts.

### A5 Rain test (before.png, after.png, same crop, same angle)
Before: a plain canvas sneaker soaked through, dark wet patches, standing in a shallow puddle, rain falling.
After: the master sneaker in the same puddle and rain, water beading and rolling off the upper, upper dry.

### A6 Sketch (sketch.png)
Industrial design sketch of the master sneaker, black ink on off-white paper, construction lines, small handwritten callouts (no readable words), same side angle and scale as master_haldi.png.

### A7 Lookbook (city_01..08.png, 4:5)
People wearing the sneaker in the rain in Mumbai, Delhi, Bengaluru and Kolkata: crossing flooded roads, under awnings, on scooters, local train stations. Candid, documentary, no faces in sharp focus, no readable text.

### A8 Community (walked_01..12.png, 1:1)
Phone-camera style photos of feet in the sneaker: puddles, rooftop, college corridor, chai stall, beach, metro. Mixed colorways.

Export: WebP. Frames from video with ffmpeg (Claude Code does it).

## Part B: Claude Code phase prompts

Phase 0: "Read CLAUDE.md, DESIGN.md and BRIEF.md. Set up the project: Next.js + TS + Tailwind tokens, fonts, Lenis + GSAP, one shared R3F Canvas, nav, empty S0-S9 sections in order with their headlines. Report and screenshot."

Phase 1: "Build S0 preloader and S2 hero. Particles sampled from the GLB surface (MeshSurfaceSampler), about 60,000 points (20,000 on mobile), cursor pushes points like wind with a curl-noise flow and they spring back. Preloader gathers the same points into the wordmark. Reduced motion: static master image."

Phase 2: "Build S1 storefront: canvas frame-sequence scrub from /public/frames/store, pinned, poster first, lazy chunks, then cross-fade into S2."

Phase 3: "Build S3 every layer on show: pinned scroll, parts separate on the Y axis, each stops with a spec box and one line from BRIEF.md, then snap back. If the GLB is one mesh, use the A3 frames instead."

Phase 4: "Build S4 colorway takeover: each scroll step spins the shoe 180 degrees and re-themes the page with a circular clip-path sweep from the shoe. Giant word in Panchang with the Devanagari word behind it. Dots and keyboard arrows also change it. Check AA in all 4 themes."

Phase 5: "Build S5 rain test slider (drag, touch, arrow keys, ripples from cursor drops) and S9 drop: countdown, size picker, waitlist form with validation, physics footer words with matter-js."

Phase 6 (if time): "Build S6 sketch lens, S7 jelly scroll lookbook, S8 ribbon (drag to spin)."

Phase 7: "Mobile pass from DESIGN.md, performance budget, reduced motion, meta tags, full 8-point audit, deploy to Vercel."

## Part C: Review loop
After each phase, send me the report and screenshots. Fix only what I list. Never start the next phase without my OK.
