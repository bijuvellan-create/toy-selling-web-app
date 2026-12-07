/* Generates the PlayNest product/hero imagery via the free Pollinations image API.
 * Run with: node scripts/fetch-images.mjs  (optional: --only=hero,bear)
 * Images are saved to frontend/public/images.
 */
import fs from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "frontend", "public", "images");
await fs.mkdir(outDir, { recursive: true });

const style =
  "premium toy catalog photography, soft warm lighting, highly detailed, photorealistic, clean composition, no text, no letters, no logos, no watermark";

const images = [
  {
    name: "hero",
    w: 1600,
    h: 1100,
    seed: 11,
    prompt:
      "A large fluffy caramel teddy bear wearing a navy blue ribbon, sitting in a cozy midnight-navy nursery surrounded by wooden alphabet blocks, a wooden toy train, a rainbow stacker and a small red toy car, warm golden lamp glow and fairy light bokeh, cinematic editorial hero photograph, rich shadows, empty dark space on the left side for a headline,",
  },
  { name: "bear", w: 900, h: 900, seed: 21, prompt: "A classic fluffy caramel-brown teddy bear with a beige bow, sitting upright, warm cream seamless studio background," },
  { name: "bunny", w: 900, h: 900, seed: 22, prompt: "An adorable cream-white plush bunny with long floppy ears and a sage ribbon, sitting upright, soft beige seamless studio background," },
  { name: "stacker", w: 900, h: 900, seed: 23, prompt: "A Montessori wooden rainbow stacker with pastel arches and a wooden bead maze, arranged neatly, cream seamless studio background, natural wood grain," },
  { name: "blocks", w: 900, h: 900, seed: 24, prompt: "A colorful wooden building block set with cubes and arches stacked into a playful tower, cream seamless studio background," },
  { name: "car", w: 900, h: 900, seed: 25, prompt: "A glossy cherry-red remote control toy sports car, three-quarter front view, cream seamless studio background, warm reflections," },
  { name: "train", w: 900, h: 900, seed: 26, prompt: "A classic wooden toy train set with colorful carriages on a curved wooden track, cream seamless studio background," },
  { name: "dollhouse", w: 900, h: 900, seed: 27, prompt: "A beautiful wooden dollhouse with pastel details, open front showing tiny furniture, standing on a cream surface, warm background," },
  { name: "hero-figure", w: 900, h: 900, seed: 28, prompt: "A generic poseable superhero action figure in a navy and gold suit with a cape, heroic pose, cream seamless studio background," },
  { name: "xylophone", w: 900, h: 900, seed: 29, prompt: "A colorful wooden children's xylophone with rainbow keys and two mallets on a cream surface," },
  { name: "playroom", w: 1600, h: 1000, seed: 30, prompt: "A happy young child lying on a cozy rug in a warm playroom, playing with a wooden toy train and colorful blocks, shelves of toys and golden lamp light, deep navy shadows, joyful editorial toy brand campaign photograph," },
  { name: "baby-toys", w: 900, h: 900, seed: 31, prompt: "A pastel baby toy gift set with a soft cloth rattle, silicone teether, stacking cups and a tiny plush elephant on a cream blanket," },
  { name: "dino", w: 900, h: 900, seed: 32, prompt: "A friendly plush green dinosaur toy with soft spikes, sitting upright, cream seamless studio background," },
  { name: "rocket", w: 900, h: 900, seed: 33, prompt: "A colorful toy rocket ship building set made of chunky plastic pieces, cream seamless studio background," },
  { name: "puzzle", w: 900, h: 900, seed: 34, prompt: "A wooden children's shape sorting puzzle with colorful geometric pieces and numbers, cream seamless studio background," },
  { name: "kite", w: 900, h: 900, seed: 35, prompt: "A bright rainbow diamond kite with flowing ribbon tails, cream seamless studio background," },
  { name: "kitchen", w: 900, h: 900, seed: 36, prompt: "A charming wooden play kitchen set in pastel mint and cream with tiny pots and utensils, cream studio background," },
  { name: "robot", w: 900, h: 900, seed: 37, prompt: "A friendly retro tin toy robot in cream, orange and navy, standing, cream seamless studio background," },
  { name: "bicycle", w: 900, h: 900, seed: 38, prompt: "A cute mint-green children's balance bike with wooden details, cream seamless studio background," },
  { name: "marble-run", w: 900, h: 900, seed: 39, prompt: "A wooden marble run tower toy with colorful tracks and glass marbles, cream seamless studio background," },
  { name: "doctor-kit", w: 900, h: 900, seed: 40, prompt: "A vintage-style wooden toy doctor kit with a stethoscope, bottles and a little bag, pastel details, cream seamless studio background," },
  { name: "stacking-cups", w: 900, h: 900, seed: 41, prompt: "A set of pastel silicone baby stacking cups and a soft ball, arranged on a cream surface, gentle lighting," },
];

const only = process.argv.find((a) => a.startsWith("--only="));
const wanted = only ? only.split("=")[1].split(",") : null;
const list = wanted ? images.filter((i) => wanted.includes(i.name)) : images;

async function generate(img) {
  const prompt = `${img.prompt} ${style}`;
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=${img.w}&height=${img.h}&seed=${img.seed}&nologo=true`;
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(180000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 20000) throw new Error(`Suspiciously small image (${buf.length} bytes)`);
      const file = path.join(outDir, `${img.name}.jpg`);
      await fs.writeFile(file, buf);
      console.log(`[ok] ${img.name}.jpg (${(buf.length / 1024).toFixed(0)} KB)`);
      return;
    } catch (err) {
      console.log(`[retry ${attempt}] ${img.name}: ${err.message}`);
      await new Promise((r) => setTimeout(r, 8000 * attempt));
    }
  }
  console.log(`[FAILED] ${img.name}`);
}

for (const img of list) {
  await generate(img);
  await new Promise((r) => setTimeout(r, 2500));
}
console.log("Done.");
