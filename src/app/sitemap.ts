import type { MetadataRoute } from "next";
import { CLUSTERS, SITE_URL } from "@/lib/site";
import { getCompletedArticlesMeta } from "@/lib/articles";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const baseRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms-of-service`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/affiliate-disclosure`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/legal-notice`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/carlos-eden-lingan-borja`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    ...CLUSTERS.map((c) => ({
      url: `${SITE_URL}/category/${c.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];

  const articleRoutes: MetadataRoute.Sitemap = getCompletedArticlesMeta().map((item) => ({
    url: `${SITE_URL}/${item.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: item.type === "transactional" ? 0.75 : 0.7,
  }));

  return [...baseRoutes, ...articleRoutes];
}
