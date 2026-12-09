#!/usr/bin/env node
/**
 * Validates all completed articles in data/seo-plan.json:
 * - JSON file exists in src/content/articles/<slug>.json
 * - Informational >= 850 words, NO image, NO .webp file
 * - Transactional >= 1100 words, HAS image, .webp exists and < 100 KB
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
const IMG_DIR = path.join(ROOT, "public", "images", "articles");
const MAX_BYTES = 100 * 1024;

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const completed = plan.filter((p) => p.status === "completed");

if (completed.length === 0) {
  console.log("No completed articles to validate yet.");
  process.exit(0);
}

const errors = [];
let transCount = 0;
let infoCount = 0;

for (const item of completed) {
  const jsonPath = path.join(ARTICLES_DIR, `${item.slug}.json`);
  if (!fs.existsSync(jsonPath)) {
    errors.push(`Missing article JSON: ${item.slug}.json`);
    continue;
  }
  const art = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  const imgPath = path.join(IMG_DIR, `${item.slug}.webp`);

  if (item.type === "informational") {
    infoCount++;
    if (art.wordCount < 850) {
      errors.push(`Informational under 850 words (${art.wordCount}): ${item.slug}`);
    }
    if (art.image !== null && art.image !== undefined) {
      errors.push(`Informational must not have image metadata: ${item.slug}`);
    }
    if (fs.existsSync(imgPath)) {
      errors.push(`Informational must not have .webp file: ${item.slug}.webp`);
    }
  } else {
    transCount++;
    if (art.wordCount < 1100) {
      errors.push(`Transactional under 1100 words (${art.wordCount}): ${item.slug}`);
    }
    if (!art.image || !art.image.src) {
      errors.push(`Transactional missing image metadata: ${item.slug}`);
    }
    if (!fs.existsSync(imgPath)) {
      errors.push(`Missing transactional .webp file: ${item.slug}.webp`);
    } else {
      const size = fs.statSync(imgPath).size;
      if (size >= MAX_BYTES) {
        errors.push(`Transactional .webp >= 100KB (${size} bytes): ${item.slug}.webp`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`BATCH VALIDATION FAILED (${errors.length} errors):`);
  errors.slice(0, 30).forEach((e) => console.error(" -", e));
  process.exit(1);
}

console.log(`BATCH VALIDATION PASSED: ${completed.length} completed (${transCount} transactional, ${infoCount} informational).`);
