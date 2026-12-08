# ASSETS.md — Tumhara kaam, step by step

Sab raw files `khaak/assets-src/` mein daalo (ye folder git mein nahi jaata). Main wahan se uthake compress karke `public/` mein lagaunga. File naam bilkul waise hi rakhna jaise neeche likhe hain.

Golden rule: pehle MASTER shoe image banao. Baaki har image aur video mein wahi image reference ke roop mein do, taaki shoe ki shape kabhi na badle.

Har prompt se pehle PROMPTS.md ka **A0 art direction** paragraph paste karo.

---

## Order (isi order mein banao)

| # | File | Kab chahiye | Kitna time |
|---|---|---|---|
| 1 | `master_haldi.png` | Abhi (Phase 1) | 30-60 min |
| 2 | `shoe.glb` | Abhi (Phase 1) | 30-60 min |
| 3 | `master_mitti.png`, `master_baarish.png`, `master_kaajal.png` | Phase 4 se pehle | 30 min |
| 4 | `store_start` + `store_end` images, phir `store-desktop.mp4`, `store-mobile.mp4` | Phase 2 | 1-2 ghante |
| 5 | `before.png`, `after.png` | Phase 5 | 30-60 min |
| 6 | `sketch.png`, `city_01..08.png`, `walked_01..12.png` | Phase 6 (agar time ho) | baad mein |

---

## 0. STEP-BY-STEP PROMPTS (final master_haldi ke baad)

Har step mein: ChatGPT mein `master_haldi.png` upload karo (ya pichli image ke upar edit karo), prompt paste karo, result `assets-src/` mein diye gaye naam se save karo.

**Step 1: background hatao** → `master_haldi_cut.png`
ChatGPT ka "Remove BG" button dabao. Agar woh nahi hai to:
```
Remove the background completely and make it transparent. Keep the sneaker exactly as it is, including its soft edges. Export as PNG.
```

**Step 2: Mitti** → `master_mitti.png`
```
Edit this image. Change only the colour of all the suede overlays (toe, eyestay, heel, side wing panel, heel tab) from turmeric yellow to deep clay red, like wet terracotta. Keep everything else exactly the same: canvas, laces, stitching, bell, speckled sole, gum outsole, the KHAAK text, the tongue label, the background, lighting, angle and size.
```

**Step 3: Baarish** → `master_baarish.png`
```
Edit this image. Change only the colour of all the suede overlays (toe, eyestay, heel, side wing panel, heel tab) from turmeric yellow to deep storm blue, like a monsoon sky. Keep everything else exactly the same: canvas, laces, stitching, bell, speckled sole, gum outsole, the KHAAK text, the tongue label, the background, lighting, angle and size.
```

**Step 4: Kaajal** → `master_kaajal.png`
```
Edit this image. Change all the suede overlays (toe, eyestay, heel, side wing panel, heel tab) from turmeric yellow to soot black suede, and change the off-white canvas to charcoal grey canvas. Keep everything else exactly the same: off-white laces, stitching, brass bell, speckled sole, gum outsole, the KHAAK text, the tongue label, the background, lighting, angle and size.
```

**Step 5: 3/4 front view** → `view_34.png`
```
Show the exact same sneaker from this image, same design, same colours, same materials and details, from a three-quarter front view (camera at the front left, slightly above). Plain warm dust-beige studio background, same soft lighting. Whole shoe in frame. No other changes.
```

**Step 6: back view** → `view_back.png`
```
Show the exact same sneaker from this image, same design, same colours, same materials and details, seen straight from behind (rear view, heel facing the camera). Plain warm dust-beige studio background, same soft lighting. Whole shoe in frame. No other changes.
```

**Step 7: medial side** → `view_inside.png`
```
Show the exact same sneaker from this image, same design and colours, from the other side (inner medial side, toe pointing right). Plain warm dust-beige studio background, same lighting. Whole shoe in frame.
```

**Step 8: 3D model** → `shoe.glb`
1. tripo3d.ai ya meshy.ai kholo, "Multi-view to 3D" (ya "Image to 3D" with multiple images) chuno
2. Upload karo: `master_haldi.png` (side), `view_34.png`, `view_back.png`, `view_inside.png`
3. Texture ON, quality high, Generate
4. Download karo **GLB** format, naam `shoe.glb`, `assets-src/` mein daalo

**Step 9: storefront** (Phase 2 ke liye) → `store_start_16x9.png`, `store_end_16x9.png`
```
A small minimal sneaker store on an old Indian city street at dusk in heavy monsoon rain. Glass shop front and glass door, warm light inside, wet road reflecting the light, puddles, rain streaks. Camera at eye level across the street. No readable text on any sign. Photorealistic, cinematic, 16:9.
```
```
Inside the same store: one sneaker (use the reference image) on a raw concrete plinth under a single warm spotlight, rain visible through the glass behind, dark moody interior. No readable text. Photorealistic, cinematic, 16:9.
```
Phir koi video tool (Kling, Runway, Luma) mein start + end frame do, prompt: `camera walks slowly across the wet street, the glass door swings open, camera moves inside and stops in front of the plinth`, 5-6 sec, no cuts. Same 9:16 mein bhi.

**Step 10: rain test** (Phase 5 ke liye) → `after.png`, `before.png` (dono 4:3, same crop)
```
The sneaker from the reference image standing in a shallow puddle on a wet street, heavy rain falling, water drops beading and rolling off the suede and canvas, upper stays dry. Side view, low camera. Photorealistic, 4:3.
```
```
Same exact framing, puddle and rain, but the shoe is a plain cheap canvas sneaker that is soaked through, dark wet patches all over, dripping. Photorealistic, 4:3.
```

---

## 1C. Shoe v4: tumhare refs ka mix

Tumhare 11 refs mein ek common baat hai: **slim, low court/terrace sneakers** (flat sole, gum outsole, suede, clean panels), aur Indian craft wale details (frayed raw-edge overlays, contrast stitching, Devanagari labels, ghungroo chain). Running shoe wala look kisi bhi ref mein nahi hai. Isliye v4 mein silhouette badla hai, aur KHAAK ki pehchaan (speckled sole, waterproof story) wahi rakhi hai.

| Ye liya | Kahan se (sirf mood) |
|---|---|
| Slim low court shape, clean panels, flat cupsole | classic court sneakers |
| Gum outsole, suede overlays, T-shaped toe overlay | terrace sneakers |
| Frayed raw-edge overlays, contrast stitching, Devanagari tongue label, ghungroo charm | Indian craft streetwear |
| Off-white base + ek strong colour | sabhi refs |

**Kisi ke signature cheez nahi** (no swoosh, no 3 stripes, no shell toe). KHAAK ka apna side mark: **ek raindrop shape ka suede panel** jis par ripple stitching ho.

### Master prompt v4
```
Product photograph of an original premium low-top court sneaker from a new Indian streetwear label, handcrafted feel.
Exact side profile (lateral view), toe pointing left, centered, whole shoe in frame with generous margin.
Plain seamless warm dust-beige studio background, soft contact shadow, soft key light from top left.

Silhouette: slim, low-profile terrace and court style, flat stitched cupsole, slight toe spring.
Upper: off-white waxed waterproof canvas base. Turmeric-yellow suede overlays with raw frayed edges and visible off-white contrast stitching: a T-shaped toe overlay, the eyestay, and the heel overlay. Small perforations on the toe.
Signature side mark: one raindrop-shaped turmeric suede panel on the quarter with three thin ripple lines of stitching inside it.
Tongue: padded, with a small woven label showing the Devanagari word "ख़ाक". Heel tab: tiny debossed "KHAAK" wordmark.
Craft detail: one small brass ghungroo bell charm tied to the lowest lace.
Sole: off-white cupsole with fine terrazzo speckles of soot black and clay red, gum rubber outsole underneath.
Laces: flat waxed laces in off-white.

No other brand logos, no stripes, no swoosh, no shell toe. Photorealistic, high-end product photography, sharp focus across the whole shoe.
```

**Colorways** (sirf suede ka colour badlo, baaki same): mitti = clay red suede, baarish = storm blue suede, kaajal = soot black suede + soot canvas.

### Important tips
- Image tool mein **Nike, Adidas ya Converse ki photos reference mat do**. Unke logo aur stripes tumhare shoe mein aa jaayenge. Reference sirf apna pichla KHAAK image (v2) ya Gully wali photos do, aur woh bhi "style reference" ki tarah.
- Ek baar haldi wala pasand aa jaaye, to baaki 3 colours usi image ko edit karke banao (sirf suede ka colour badlo).
- Wo cream shoe jispe blue haath se bani lines hain, woh S6 ("We drew it") ke sketch style ke liye perfect inspiration hai.

---

## 1B. Shoe v3: Indian streetwear "hype drop" look

v2 se technical runner wala look aaya. v3 mein street ka attitude chahiye: chunky silhouette, alag-alag panels, suede + mesh, aur chhota sa apna KHAAK logo. Reference brands se sirf **mood** lena hai, unka koi model ya logo copy nahi karna (copy se legal problem aur "fake" feel dono aate hain).

**v2 se kya rakhna hai:** speckled dust midsole, smoky monsoon shield, gum outsole. Ye KHAAK ki pehchaan hain.

### Master prompt v3 (side profile, plain background)
```
Product photograph of an original premium streetwear sneaker from a new Indian sneaker label, hype limited-drop energy.
Exact side profile (lateral view), toe pointing left, centered, whole shoe in frame, generous margin.
Plain seamless warm dust-beige studio background, soft contact shadow, soft key light from top left, crisp rim light.

Silhouette: low-top, chunky and confident, retro basketball-meets-skate stance, thick padded collar, puffy tongue.
Upper: layered panels. Turmeric-yellow premium suede on the toe overlay, eyestay and heel overlay; off-white waterproof ripstop mesh on the quarter; perforated toe box; soot-black leather eyestay trim.
Signature monsoon shield: one bold sweeping side panel shaped like a breaking wave, smoky translucent TPU, water droplets beading on it.
Midsole: chunky cupsole in off-white foam with fine terrazzo speckles of soot black and clay red, visible stitching on the toe sidewall.
Outsole: gum rubber, siped, slightly visible.
Laces: thick off-white rope laces with turmeric-yellow aglets.
Branding (minimal): a tiny debossed "KHAAK" wordmark on the heel tab and a small woven label with the Devanagari letter "ख़" on the tongue. Nothing else.

No other brand logos, no stripes, no swoosh, no copied designs. Photorealistic, high-end product photography, sharp focus across the whole shoe.
```

**Colorways:** wahi table neeche (1A) wali, bas "suede overlays" ka colour badlo. Mesh off-white aur midsole speckled hi rahenge.

### Reference photos se mix-and-match
1. Jo sneakers pasand hain (Gully Labs, Comet, Nike, Adidas, koi bhi), unki photos `assets-src/refs/` mein daal do
2. Mujhe bolo "refs daal diye". Main har shoe se ek-ek cheez chun ke (jaise kisi ka collar, kisi ka sole, kisi ka colour blocking) ek **original** design spec aur prompt likh dunga
3. Image tool mein refs ko **style reference** ki tarah do, copy ke liye nahi. Prompt mein brand ka naam mat likhna

---

## 1A. Shoe design v2: "designer" wala look

Pehle wale shoe generic walking/hiking shoe lag rahe the. Isliye ab shoe ke 3 signature elements hain, jinse uski apni pehchaan banti hai (jaise bade brands ka hota hai, par copy kisi ka nahi):

1. **Monsoon shield:** smoky translucent TPU mudguard jo toe se side tak lehar (wave) ki tarah wrap karta hai, aur us par paani ki boondein hoti hain
2. **Dust midsole:** off-white foam par terrazzo jaise soot aur clay ke speckles. Yahi "khaak" (dust) hai, aur hero ke particles se story judti hai
3. **Heel cage:** matte black exposed heel counter, contrast pull loop, single lace lock

### Master prompt (side profile, plain background). Ye site ke liye zaroori hai

```
Product photograph of an original premium lifestyle-performance sneaker by a top footwear design studio.
Exact side profile (lateral view), toe pointing left, centered, whole shoe in frame with generous margin.
Plain seamless studio background in warm dust beige, soft contact shadow, soft key light from top left, crisp rim light along the top line.

Design: low-top, sleek and athletic, forward-leaning stance, slight toe spring.
Upper: engineered knit in turmeric yellow with a fine woven grid, tonal layered overlays with welded no-sew edges.
Monsoon shield: a smoky translucent TPU mudguard wrapping the toe and sweeping back along the lower sides like a breaking wave, tiny water droplets beading on it.
Dust midsole: sculpted chunky foam in off-white with fine terrazzo speckles of soot black and clay red, deep horizontal drain grooves on the side wall, slightly flared heel.
Heel: exposed matte soot-black heel counter cage, clay-red heel pull loop. Flat laces with one rubber lace lock.
Outsole: gum rubber with deep siped lugs.
Colour blocking: turmeric yellow upper, soot black accents, clay red pull loop, off-white speckled midsole, gum outsole.

No logos, no text, no stripes, no swoosh, no brand marks. Photorealistic, high-end product photography, sharp focus across the whole shoe.
```

**Negative prompt** (agar tool mein option ho): `logo, text, watermark, stripes, swoosh, brand mark, hiking boot, high top, props, people, cluttered background, cropped shoe`

### Colorways: same shoe, sirf colours badlo (reference mein haldi master do)
| File | Upper | Accents | Pull loop |
|---|---|---|---|
| master_mitti.png | clay red | soot black | turmeric yellow |
| master_baarish.png | storm blue | soot black | turmeric yellow |
| master_kaajal.png | soot black | charcoal | clay red |
Midsole (speckled off-white), shield aur outsole **same** rehne chahiye.

### Campaign shot (bonus, S4 aur social ke liye)
```
Same sneaker (use the reference image), three-quarter front view, very low camera at ground level,
standing on wet dark concrete with a mirror puddle reflection, frozen raindrops in the air, warm streetlight rim light,
blurred monsoon street at dusk behind, cinematic, shallow depth of field. No text, no logos.
```

### Detail shots (S3 layers ke liye, 1:1)
- `detail_shield.png`: macro of the smoky TPU toe shield with water droplets beading and rolling off
- `detail_midsole.png`: macro of the speckled terrazzo foam midsole and its drain grooves
- `detail_heel.png`: macro of the matte black heel cage and clay-red pull loop

### Tumhari pichli images ka kya karein
Woh waste nahi hain. Geeli street, purane darwaze aur warm light wala background S7 (Streets) ya S1 ke mood ke liye acha hai. Unhe `assets-src/mood/` mein rakh do.

---

## 1. master_haldi.png (sabse zaroori)

**Tool:** koi bhi image generator jo high quality de (Midjourney, Flux, Ideogram, Gemini image, ChatGPT image, jo tumhare paas ho).

**Settings:**
- Aspect ratio **3:2**, kam se kam **2400 × 1600 px**
- PNG

**Prompt:** PROMPTS.md ka A0 + A1 paragraph.

**Kaise check karo (sab YES hona chahiye):**
- Shoe **bilkul side se** dikh raha hai, toe **left** ki taraf
- Poora shoe frame ke andar, centre mein, chaaron taraf khaali jagah
- Background plain dust-beige, koi texture ya props nahi
- Koi logo, swoosh, stripes ya text **nahi** (real brand jaisa dikha to reject)
- Upper haldi (turmeric) yellow, sole off-white, outsole gum + black
- 4-8 generate karo, sabse clean wala chuno

**Tip:** agar tool upscale deta hai to upscale karke save karo.

---

## 2. shoe.glb (3D model)

Do raste. **Option A better hai** kyunki S3 (exploded layers) ko alag parts chahiye.

### Option A: free/paid GLB download (recommended)
1. **sketchfab.com** kholo, search: `sneaker` ya `running shoe`
2. Filters: **Downloadable** on, License: **CC0** ya **CC Attribution** (CC-BY ho to footer mein credit dunga, mujhe author ka naam aur link bhej dena)
3. Model chuno jismein:
   - koi brand logo na ho (Nike, Adidas jaisa kuch bhi nahi)
   - "Model Inspector" mein **alag alag meshes/objects** ho (upper, sole, insole, laces)
   - triangles 200k se kam ho to best
4. Download → **glTF Binary (.glb)** format
5. File ka naam `shoe.glb` rakho, `assets-src/` mein daalo
6. Licence ka screenshot bhi `assets-src/shoe-licence.png` mein rakh do

Color ki tension mat lo, main code mein haldi/mitti/baarish/kaajal mein recolor kar dunga.

### Option B: image se 3D (agar A mein kuch acha na mile)
1. **Meshy**, **Tripo** ya **Rodin** (koi bhi ek) kholo, "Image to 3D" choose karo
2. `master_haldi.png` upload karo
3. Export: **GLB**, texture on
4. Naam `shoe.glb`, `assets-src/` mein daalo
5. Isse ek hi mesh milega, isliye S3 ke liye tumhe **A3 exploded video** bhi banana padega (PROMPTS.md A3)

**Check:** file 30 MB se badi ho to bhi chalega, main Draco se compress karke 2 MB ke andar laaunga.

---

## 3. Baaki 3 masters (mitti, baarish, kaajal)

1. Image tool mein `master_haldi.png` ko **reference / edit image** ki tarah do
2. Same prompt, sirf color badlo: "clay red upper" / "storm blue upper" / "soot black upper"
3. Agar tool mein "edit" ya "vary region" hai to usi image ka sirf upper ka color badlo, ye sabse safe hai

**Check:** chaaron images ko ek ke upar ek rakho (ya jaldi se flip karke dekho): shoe ki shape, angle, size, shadow **same** hone chahiye. Sirf color alag.

---

## 4. Storefront video (S1)

**Step 1: do images banao**, PROMPTS.md A4 se:
- `store_start_16x9.png` (1920×1080) aur `store_end_16x9.png`
- `store_start_9x16.png` (1080×1920) aur `store_end_9x16.png`
- End image mein plinth par jo shoe hai, usmein `master_haldi.png` reference do

**Step 2: video banao**
- Tool: koi bhi jo **start frame + end frame** leta ho (Kling, Runway, Luma, Veo, Hailuo, jo tumhare paas ho)
- Start = store_start, End = store_end
- Prompt: PROMPTS.md A4 ka video line
- Length **5-6 sec**, camera steady, **no cuts**, highest quality, MP4
- Ek 16:9 (`store-desktop.mp4`), ek 9:16 (`store-mobile.mp4`)

**Check:** door khulta dikhe, camera jhatke na khaaye, end mein shoe plinth par clear dikhe. Frames main nikaal lunga.

---

## 5. Rain test (S5)

1. `after.png` pehle banao: master shoe reference ke saath, puddle mein, paani ki boondein upper se gir rahi hain, upper sukha
2. `before.png`: **same crop, same angle**, ek simple canvas sneaker jo bheeg ke dark ho gaya hai
3. Size dono ka same: **1600 × 1200** (4:3)

**Check:** dono images ko slider ki tarah overlay karo to shoe ki jagah same honi chahiye.

---

## Jab koi file ready ho

1. `khaak/assets-src/` mein daalo
2. Mujhe bas likh do: "master_haldi aur shoe.glb daal diye"
3. Main compress, optimize aur site mein laga dunga

## Kya bilkul nahi karna
- Unsplash/Google se image utha ke mat daalna (checklist point 5)
- Kisi real brand ka logo ya shoe nahi
- Images mein koi text nahi
