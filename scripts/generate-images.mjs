#!/usr/bin/env node
/**
 * Generates realistic < 100 KB WebP images ONLY for transactional articles
 * via Supabase Edge Function `partylinenplanner-images` (gpt-image-2.5-flare, quality: "low", output_format: "webp").
 *
 * Strictly skips any item with type !== "transactional" or requiresImage !== true.
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const SEO_PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const USED_PROMPTS_PATH = path.join(ROOT, "data", "used-image-prompts.json");
const OUT_DIR = path.join(ROOT, "public", "images", "articles");
const ENDPOINT = "https://ehwjvuhbimqakvzqbvvg.supabase.co/functions/v1/partylinenplanner-images";
const TOKEN = "plp-img-2026";
const MAX_BYTES = 100 * 1024;

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(path.dirname(USED_PROMPTS_PATH), { recursive: true });

const ANGLES = [
  "35mm eye-level banquet hall editorial framing",
  "45-degree diagonal view across the dressed table corner",
  "50mm medium close-up showing fabric weave and hem drop",
  "24mm wide reception room composition with natural depth",
  "elevated mezzanine perspective looking across coordinated tables",
  "low-angle shot highlighting floor-length drape clearance",
  "clean overhead 75-degree flat-lay of folded linens and place setting",
  "side-profile documentary shot showing table height and overhang",
];

const LIGHTING = [
  "bright natural morning window light",
  "warm golden-hour outdoor tent sunlight",
  "soft diffused ballroom chandelier lighting",
  "crisp overcast garden courtyard daylight",
  "warm afternoon conservatory sunlight",
  "balanced neutral catering showroom lighting",
];

const SETTINGS = [
  "in an airy garden wedding tent",
  "in a classic hotel ballroom reception",
  "on a sunlit backyard patio dining setup",
  "inside a modern catering prep showroom",
  "under a rustic timber-frame barn pavilion",
  "on an outdoor lakeside terrace",
];

const PALETTES = [
  "warm ivory, champagne gold, sage greenery",
  "crisp white, deep espresso wood, brushed brass",
  "soft linen beige, eucalyptus green, matte charcoal",
  "classic black, warm alabaster, polished stainless steel",
  "terracotta, cream cotton, warm oak tones",
];

const ACTIONS = [
  "neatly draped and pressed for guest seating",
  "styled with dinner plates, glassware, and folded napkins",
  "arranged for a buffet catering service line",
  "secured cleanly along the table edge for outdoor wind",
  "layered with a centered runner and minimal florals",
];

function parseArg(name, fallback) {
  const found = process.argv.find((a) => a.startsWith(`--${name}=`));
  return found ? found.split("=")[1] : fallback;
}

const limit = Number(parseArg("limit", "25"));
const concurrency = Math.max(1, Math.min(8, Number(parseArg("concurrency", "4"))));
const slugsFilter = parseArg("slugs", "");
const onlySlugs = slugsFilter ? new Set(slugsFilter.split(",").map((s) => s.trim())) : null;

const plan = JSON.parse(fs.readFileSync(SEO_PLAN_PATH, "utf8"));
let usedPrompts = fs.existsSync(USED_PROMPTS_PATH)
  ? JSON.parse(fs.readFileSync(USED_PROMPTS_PATH, "utf8"))
  : {};

const candidates = plan.filter((item) => {
  if (item.type !== "transactional" || item.requiresImage !== true) return false;
  if (onlySlugs && !onlySlugs.has(item.slug)) return false;
  const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
  return !fs.existsSync(outPath);
});

const targets = candidates.slice(0, limit);
if (targets.length === 0) {
  console.log("No pending transactional images to generate.");
  process.exit(0);
}

console.log(`Generating ${targets.length} transactional WebP images (concurrency=${concurrency})...`);

async function compressUnder100KB(rawBuffer, outPath) {
  const widths = [900, 780, 660];
  const qualities = [78, 68, 58, 48, 38];
  for (const w of widths) {
    for (const q of qualities) {
      const buf = await sharp(rawBuffer)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: q, effort: 5 })
        .toBuffer();
      if (buf.length < MAX_BYTES) {
        fs.writeFileSync(outPath, buf);
        return buf.length;
      }
    }
  }
  const fallback = await sharp(rawBuffer)
    .resize({ width: 600, withoutEnlargement: true })
    .webp({ quality: 32, effort: 6 })
    .toBuffer();
  fs.writeFileSync(outPath, fallback);
  return fallback.length;
}

function buildUniqueVisualSpec(item, idx) {
  const hash = [...item.slug].reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) >>> 0, idx + 7);
  const cameraAngle = ANGLES[hash % ANGLES.length];
  const lighting = LIGHTING[(hash >>> 3) % LIGHTING.length];
  const setting = SETTINGS[(hash >>> 6) % SETTINGS.length];
  const palette = PALETTES[(hash >>> 9) % PALETTES.length];
  const action = ACTIONS[(hash >>> 12) % ACTIONS.length];
  const subject = item.uniqueVisualBrief || item.title;
  const prompt = `${subject}, ${action}, ${setting}, ${lighting}, color palette of ${palette}, ${cameraAngle}`;
  return { subject, action, setting, lighting, palette, cameraAngle, prompt };
}

let cursor = 0;
let okCount = 0;
let failCount = 0;

async function worker() {
  while (cursor < targets.length) {
    const idx = cursor++;
    const item = targets[idx];
    const outPath = path.join(OUT_DIR, `${item.slug}.webp`);
    const spec = buildUniqueVisualSpec(item, idx);

    let success = false;
    for (let attempt = 1; attempt <= 3 && !success; attempt++) {
      try {
        const res = await fetch(ENDPOINT, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-plp-token": TOKEN,
          },
          body: JSON.stringify({
            slug: item.slug,
            prompt: spec.prompt,
            size: "landscape",
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.ok || !data.b64) {
          throw new Error(data.error || `HTTP ${res.status}`);
        }
        const rawBuf = Buffer.from(data.b64, "base64");
        const finalBytes = await compressUnder100KB(rawBuf, outPath);
        if (finalBytes >= MAX_BYTES) {
          throw new Error(`Image exceeded 100KB (${finalBytes} bytes)`);
        }
        usedPrompts[item.slug] = spec;
        okCount++;
        console.log(`[OK ${okCount}/${targets.length}] ${item.slug}.webp (${(finalBytes / 1024).toFixed(1)} KB)`);
        success = true;
      } catch (err) {
        if (attempt === 3) {
          failCount++;
          console.error(`[FAIL] ${item.slug}: ${err.message}`);
        } else {
          await new Promise((r) => setTimeout(r, 1500 * attempt));
        }
      }
    }
  }
}

await Promise.all(Array.from({ length: concurrency }, () => worker()));
fs.writeFileSync(USED_PROMPTS_PATH, JSON.stringify(usedPrompts, null, 2), "utf8");
console.log(`Image run complete: ${okCount} succeeded, ${failCount} failed.`);
if (failCount > 0) process.exit(1);
