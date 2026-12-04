# Full Vertical — image handoff

Prompts for Gemini / GPT image generation. Sebastian generates; nothing here has been generated.

## How to use
1. Attach the current placeholder as a reference image (file named in each block, in `public/art/`). It carries the approved composition.
2. Paste the shared style line, then the prompt for that image.
3. Export at the size listed, as PNG or WebP, and keep the same file name so it drops straight into the site.
4. No text, logos or watermarks in any image unless the prompt says so. Letters come out wrong and the site adds its own text.

## Shared style line (paste first, every time)
> Premium 3D render, soft studio lighting, violet and lilac palette (#7C4DFF violet, #D9CCFF lilac, deep indigo #0B0C22 shadows), glossy glass and chrome surfaces with pink and blue reflections, shallow depth of field, clean uncluttered background, high detail, no text, no watermark.

## Service cards — 5 images
Shown at about 5:4. Export **1200 × 960**. Keep the subject centred with breathing room; the card crops the edges slightly.

| File | Subject |
|---|---|
| `service-brand.webp` | Brand & Creative Direction |
| `service-web.webp` | Websites & Digital Experiences |
| `service-ai.webp` | AI Agents & Automation |
| `service-marketing.webp` | Marketing Campaigns & Content |
| `service-systems.webp` | Business Systems & Operations |

**service-brand**
> Close-up, slightly angled top view of premium brand stationery on a dark charcoal textured surface: one violet letterpress card on top and two dark grey cards beneath, edges overlapping, subtle embossed paper texture, soft side light, blank surfaces with no lettering.

Afterwards the "FV" mark can be placed on the violet card in an editor once the final logo exists. Do not let the generator invent a logo.

**service-web**
> A silver laptop and a smartphone standing side by side on a glossy lilac surface, both screens showing the same landscape website hero: green hills and snow mountains at sunrise, simple abstract navigation bars, no readable words. Soft violet gradient background, gentle reflections under the devices.

**service-ai**
> A single large glass sphere resting on a glossy surface, glowing from within with pink and violet light, thin bright rim highlights, faint reflection beneath, magenta-to-violet gradient background.

**service-marketing**
> A mirrorless camera made of translucent lilac glass and chrome, three-quarter front view, large lens with deep violet reflections, resting on a glossy surface, soft violet gradient background.

**service-systems**
> A wide dark monitor seen at a slight angle showing an analytics dashboard: violet bar chart, a ring chart, small line charts and side navigation, all abstract shapes with no readable words or numbers. Dark indigo room, soft violet glow from the screen.

## Services side art — 1 image
`services-art.webp`. Tall strip, about 1:4. Export **600 × 2400**.
> Tall vertical composition: a liquid chrome ribbon in violet, blue and pink flowing in an S-curve from top to bottom along the left side, with one glass sphere floating beside it at mid-height reflecting a small sunset mountain scene. Pale lilac background fading to near white on the right.

## AI section orb — 1 image
`automation-orb.webp`. Square, shown small. Export **400 × 400** with a transparent background if the tool allows; otherwise pure black (#000) background.
> A single glossy glass orb, violet and pink with a bright highlight at upper left, centred, nothing else in frame.

## Project cards — 5 images
Shown at about 9:10. Export **1080 × 1200**.

These sit under real brand names, so a generated picture reads as that client's work. Real photos from each project are the better choice. If concept images are used anyway, these keep the approved look:

| File | Brand on the card |
|---|---|
| `work-kowi-sei.webp` | KOWI SEI |
| `work-sure.webp` | SURE |
| `work-nanotech.webp` | NANOTECH COLOMBIA |
| `work-life-of-footie.webp` | LIFE OF FOOTIE |
| `work-trap-haus.webp` | TRAP HAUS |

**work-kowi-sei** — use the `kowi-image-prompts` skill for this one; it holds the locked KOWI SEI look. Composition to keep: a tropical villa at dusk with warm lit windows, palm silhouettes, a still pool in the foreground reflecting a pink and violet sky.

**work-sure**
> Black hoodies and tees hanging on a steel clothing rail, one grey garment at the front, moody monochrome studio, soft overcast light, shallow depth of field, blank garments with no logos or lettering.

**work-nanotech**
> Macro photograph of a fresh green leaf with a large water droplet beading on its surface and smaller droplets around it, dark green blurred background, crisp detail, natural light.

**work-life-of-footie**
> A man seen from behind in a dark jacket and plain cap, looking out over a city skyline at dusk, pink and violet sky, city lights starting to glow, shallow depth of field. No logos.

**work-trap-haus**
> A concert crowd in silhouette with raised hands facing a stage, violet and white beams of stage light cutting through haze, energetic, wide shot.

Skip the shared style line for the four photo-style project images (SURE, NANOTECH, LIFE OF FOOTIE, TRAP HAUS); use this instead:
> Editorial photograph, natural lens look, rich but realistic colour, high detail, no text, no watermark.

## Not for generation
- **Hero** (`hero.webp`) and **About** (`about.webp`): approved artwork. Regenerating or AI-upscaling changes the kid. These need the original full-size files.
- **Logo**: final logo pending.

## Checklist before sending images back
- Right file name and size.
- No text, logo or watermark the prompt didn't ask for.
- Subject centred, nothing important within 8% of any edge.
- Colours sit with the site's violet / lilac / indigo.
