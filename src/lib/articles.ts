import fs from "node:fs";
import path from "node:path";

export type ArticleType = "transactional" | "informational";

export interface SeoPlanItem {
  id: string;
  type: ArticleType;
  cluster: string;
  slug: string;
  primaryKeyword: string;
  searchIntentSummary: string;
  title: string;
  targetTransactionalSlug: string;
  amazonProductFocus: string;
  minWords: number;
  requiresImage: boolean;
  uniqueVisualBrief: string | null;
  status: "pending" | "completed";
}

export interface ArticleFaq {
  question: string;
  answer: string;
}

export interface TransactionalProductItem {
  name: string;
  badge: string;
  bestFor: string;
  specs: string;
  summary: string;
  pros: string[];
  cons: string[];
  amazonQueryUS: string;
  amazonQueryES: string;
}

export interface ArticleSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface ArticleData {
  id: string;
  type: ArticleType;
  cluster: string;
  slug: string;
  title: string;
  metaDescription: string;
  primaryKeyword: string;
  searchIntentSummary: string;
  publishedAt: string;
  updatedAt: string;
  wordCount: number;
  readingTimeMinutes: number;
  targetTransactionalSlug: string;
  relatedSlugs: string[];
  image?: {
    src: string;
    alt: string;
    width: number;
    height: number;
  } | null;
  quickAnswer?: string;
  comparisonTable?: {
    headers: string[];
    rows: string[][];
  };
  products?: TransactionalProductItem[];
  sections: ArticleSection[];
  buyingGuide?: {
    heading: string;
    paragraphs: string[];
  };
  faqs: ArticleFaq[];
  amazonCards: Array<{
    id: string;
    badge: string;
    title: string;
    subtitle: string;
    features: string[];
    queryUS: string;
    queryES: string;
    ctaLabel: string;
  }>;
}

const DATA_DIR = path.join(process.cwd(), "data");
const ARTICLES_DIR = path.join(process.cwd(), "src", "content", "articles");

let cachedPlan: SeoPlanItem[] | null = null;

export function getSeoPlan(): SeoPlanItem[] {
  if (cachedPlan) return cachedPlan;
  const planPath = path.join(DATA_DIR, "seo-plan.json");
  if (!fs.existsSync(planPath)) return [];
  const raw = fs.readFileSync(planPath, "utf8");
  cachedPlan = JSON.parse(raw) as SeoPlanItem[];
  return cachedPlan;
}

export function getCompletedArticlesMeta(): SeoPlanItem[] {
  return getSeoPlan().filter((item) => item.status === "completed");
}

export function getArticleBySlug(slug: string): ArticleData | null {
  const filePath = path.join(ARTICLES_DIR, `${slug}.json`);
  if (!fs.existsSync(filePath)) return null;
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw) as ArticleData;
}

export function getFeaturedTransactionalMeta(limit = 6): SeoPlanItem[] {
  const completed = getCompletedArticlesMeta().filter(
    (item) => item.type === "transactional" && item.requiresImage
  );
  return completed.slice(0, limit);
}

export function getFeaturedInformationalMeta(limit = 6): SeoPlanItem[] {
  const completed = getCompletedArticlesMeta().filter(
    (item) => item.type === "informational"
  );
  return completed.slice(0, limit);
}
