#!/usr/bin/env node
/**
 * Strict 0% Anti-Cannibalization & Parameter Validator for data/seo-plan.json
 */
import fs from "node:fs";
import path from "node:path";

const PLAN_PATH = path.join(process.cwd(), "data", "seo-plan.json");
if (!fs.existsSync(PLAN_PATH)) {
  console.error("Missing data/seo-plan.json");
  process.exit(1);
}

const items = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const trans = items.filter((i) => i.type === "transactional");
const info = items.filter((i) => i.type === "informational");

const errors = [];

if (trans.length !== 1500) errors.push(`Expected 1500 transactional, got ${trans.length}`);
if (info.length !== 100) errors.push(`Expected 100 informational, got ${info.length}`);

const slugSet = new Set();
const kwSet = new Set();
const briefSet = new Set();
const transSlugs = new Set(trans.map((t) => t.slug));

const COMMERCIAL_RE = /\b(best|top|review|reviews|buy|shop|cheap|cheapest)\b/i;

for (const item of items) {
  if (slugSet.has(item.slug)) errors.push(`Duplicate slug: ${item.slug}`);
  slugSet.add(item.slug);

  const kw = item.primaryKeyword.toLowerCase().trim();
  if (kwSet.has(kw)) errors.push(`Duplicate primaryKeyword: ${kw}`);
  kwSet.add(kw);

  if (item.type === "informational") {
    if (item.requiresImage !== false) errors.push(`Informational requiresImage must be false: ${item.slug}`);
    if (item.uniqueVisualBrief !== null) errors.push(`Informational uniqueVisualBrief must be null: ${item.slug}`);
    if (item.minWords !== 850) errors.push(`Informational minWords must be 850: ${item.slug}`);
    if (!transSlugs.has(item.targetTransactionalSlug)) {
      errors.push(`Invalid targetTransactionalSlug ${item.targetTransactionalSlug} on ${item.slug}`);
    }
    if (COMMERCIAL_RE.test(item.title) || COMMERCIAL_RE.test(item.primaryKeyword)) {
      errors.push(`Commercial modifier in informational item: ${item.slug} -> ${item.title}`);
    }
  } else if (item.type === "transactional") {
    if (item.requiresImage !== true) errors.push(`Transactional requiresImage must be true: ${item.slug}`);
    if (!item.uniqueVisualBrief) errors.push(`Transactional missing uniqueVisualBrief: ${item.slug}`);
    if (briefSet.has(item.uniqueVisualBrief)) errors.push(`Duplicate visual brief on ${item.slug}`);
    briefSet.add(item.uniqueVisualBrief);
    if (item.minWords !== 1100) errors.push(`Transactional minWords must be 1100: ${item.slug}`);
  } else {
    errors.push(`Unknown type ${item.type} on ${item.slug}`);
  }
}

if (errors.length > 0) {
  console.error(`VALIDATION FAILED (${errors.length} errors):`);
  errors.slice(0, 30).forEach((e) => console.error(" -", e));
  process.exit(1);
}

console.log(`VALIDATION PASSED: 1,500 transactional + 100 informational = 1,600 items, 0% cannibalization, 0 errors.`);
