import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getArticleBySlug, getSeoPlan } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";
import InformationalArticleView from "@/components/InformationalArticleView";
import TransactionalArticleView from "@/components/TransactionalArticleView";

export const dynamicParams = true;
export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return {};

  const url = `${SITE_URL}/${article.slug}`;
  return {
    title: article.title,
    description: article.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      title: article.title,
      description: article.metaDescription,
      url,
      type: "article",
      images: article.image ? [{ url: `${SITE_URL}${article.image.src}` }] : undefined,
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const plan = getSeoPlan();
  const related = plan
    .filter(
      (item) =>
        item.status === "completed" &&
        item.slug !== article.slug &&
        (article.relatedSlugs.includes(item.slug) || item.cluster === article.cluster)
    )
    .slice(0, 4)
    .map((item) => ({ slug: item.slug, title: item.title, type: item.type }));

  if (article.type === "informational") {
    return <InformationalArticleView article={article} relatedArticles={related} />;
  }

  return <TransactionalArticleView article={article} relatedArticles={related} />;
}
