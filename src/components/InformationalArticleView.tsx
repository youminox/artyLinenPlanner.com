import Link from "next/link";
import { ArticleData } from "@/lib/articles";
import { CLUSTER_MAP, SITE_NAME, SITE_URL } from "@/lib/site";
import Breadcrumbs, { JsonLd } from "./Breadcrumbs";
import AmazonProductCard from "./AmazonProductCard";

export default function InformationalArticleView({
  article,
  relatedArticles,
}: {
  article: ArticleData;
  relatedArticles: Array<{ slug: string; title: string; type: string }>;
}) {
  const cluster = CLUSTER_MAP.get(article.cluster);
  const url = `${SITE_URL}/${article.slug}`;

  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: article.title,
        description: article.metaDescription,
        datePublished: article.publishedAt,
        dateModified: article.updatedAt,
        inLanguage: "en-US",
        wordCount: article.wordCount,
        author: { "@id": `${SITE_URL}/#org` },
        publisher: { "@id": `${SITE_URL}/#org` },
        mainEntityOfPage: url,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          ...(cluster
            ? [
                {
                  "@type": "ListItem",
                  position: 2,
                  name: cluster.shortName,
                  item: `${SITE_URL}/category/${cluster.slug}`,
                },
              ]
            : []),
          { "@type": "ListItem", position: cluster ? 3 : 2, name: article.title, item: url },
        ],
      },
      ...(article.faqs.length > 0
        ? [
            {
              "@type": "FAQPage",
              mainEntity: article.faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <article className="wrap py-10">
      <JsonLd data={ld} />
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs
          items={[
            ...(cluster
              ? [{ label: cluster.shortName, href: `/category/${cluster.slug}` }]
              : []),
            { label: article.title },
          ]}
        />

        <header className="mb-8 border-b border-[#e7dfd3] pb-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#946a25]">
            <span className="rounded-full bg-[#f5efe6] px-3 py-1">
              {cluster?.badge || "Sizing & Care Guide"}
            </span>
            <span className="text-[#5c554c]">•</span>
            <span className="text-[#5c554c]">{article.readingTimeMinutes} min read</span>
            <span className="text-[#5c554c]">•</span>
            <span className="text-[#5c554c]">{article.wordCount.toLocaleString()} words</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold leading-tight text-[#1a1815] sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 text-base text-[#5c554c]">{article.metaDescription}</p>
        </header>

        {article.quickAnswer && (
          <section className="mb-8 rounded-2xl border-l-4 border-[#1f4d3a] bg-white p-5 shadow-sm">
            <p className="mb-1 text-xs font-bold uppercase tracking-widest text-[#1f4d3a]">
              Quick Sizing Answer
            </p>
            <p className="text-base leading-relaxed text-[#1a1815]">{article.quickAnswer}</p>
          </section>
        )}

        {article.comparisonTable && (
          <div className="my-8 overflow-x-auto rounded-2xl border border-[#e7dfd3] bg-white shadow-sm">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-[#f5efe6] font-display text-xs uppercase tracking-wider text-[#1a1815]">
                <tr>
                  {article.comparisonTable.headers.map((h, i) => (
                    <th key={i} className="border-b border-[#e7dfd3] px-4 py-3 font-bold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {article.comparisonTable.rows.map((row, ri) => (
                  <tr key={ri} className="border-b border-[#e7dfd3]/60 last:border-b-0">
                    {row.map((cell, ci) => (
                      <td key={ci} className="px-4 py-3 text-[#1a1815]">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="prose prose-stone max-w-none prose-headings:font-display prose-headings:font-bold prose-headings:text-[#1a1815] prose-a:text-[#1f4d3a]">
          {article.sections.map((sec, idx) => (
            <section key={idx} className="mb-8">
              <h2>{sec.heading}</h2>
              {sec.paragraphs.map((p, pi) => (
                <p key={pi}>{p}</p>
              ))}
              {sec.bullets && sec.bullets.length > 0 && (
                <ul>
                  {sec.bullets.map((b, bi) => (
                    <li key={bi}>{b}</li>
                  ))}
                </ul>
              )}
              {idx === 1 && article.amazonCards[0] && (
                <div className="not-prose">
                  <AmazonProductCard product={article.amazonCards[0]} />
                </div>
              )}
            </section>
          ))}
        </div>

        {article.targetTransactionalSlug && (
          <div className="my-8 rounded-2xl border border-[#b8893a]/40 bg-[#f5efe6] p-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#946a25]">
              Ready to Compare Top-Rated Linens?
            </p>
            <p className="mt-1 font-display text-lg font-bold text-[#1a1815]">
              See our full product comparison &amp; bulk buyer guide for this setup
            </p>
            <Link
              href={`/${article.targetTransactionalSlug}`}
              className="btn btn-forest mt-4 text-sm"
            >
              View Recommended Buying Guide &rarr;
            </Link>
          </div>
        )}

        {article.faqs.length > 0 && (
          <section className="mt-10 rounded-2xl border border-[#e7dfd3] bg-white p-6">
            <h2 className="mb-4 font-display text-2xl font-bold text-[#1a1815]">
              Frequently Asked Questions
            </h2>
            <div className="space-y-4">
              {article.faqs.map((faq, i) => (
                <div key={i} className="border-b border-[#e7dfd3]/70 pb-4 last:border-b-0 last:pb-0">
                  <h3 className="font-display text-base font-bold text-[#1a1815]">
                    {faq.question}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#5c554c]">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {relatedArticles.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 font-display text-xl font-bold text-[#1a1815]">
              More {cluster?.shortName || SITE_NAME} Guides
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.slug}
                  href={`/${rel.slug}`}
                  className="rounded-xl border border-[#e7dfd3] bg-white p-4 text-sm font-semibold text-[#1a1815] transition hover:border-[#1f4d3a]"
                >
                  {rel.title}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
