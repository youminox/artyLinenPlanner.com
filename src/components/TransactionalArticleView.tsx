import Link from "next/link";
import { ArticleData } from "@/lib/articles";
import { CLUSTER_MAP, SITE_URL } from "@/lib/site";
import Breadcrumbs, { JsonLd } from "./Breadcrumbs";
import AmazonProductCard from "./AmazonProductCard";

export default function TransactionalArticleView({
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
        image: article.image ? `${SITE_URL}${article.image.src}` : undefined,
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
      ...(article.products && article.products.length > 0
        ? [
            {
              "@type": "ItemList",
              name: article.title,
              itemListElement: article.products.map((p, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: p.name,
              })),
            },
          ]
        : []),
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
      <div className="mx-auto max-w-4xl">
        <Breadcrumbs
          items={[
            ...(cluster
              ? [{ label: cluster.shortName, href: `/category/${cluster.slug}` }]
              : []),
            { label: article.title },
          ]}
        />

        <header className="mb-8">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#946a25]">
            <span className="rounded-full bg-[#f5efe6] px-3 py-1">
              {cluster?.badge || "Buyer's Guide"}
            </span>
            <span className="text-[#5c554c]">•</span>
            <span className="text-[#5c554c]">Updated {article.updatedAt}</span>
            <span className="text-[#5c554c]">•</span>
            <span className="text-[#5c554c]">{article.wordCount.toLocaleString()} words</span>
          </div>
          <h1 className="font-display text-3xl font-extrabold leading-tight text-[#1a1815] sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 text-base text-[#5c554c]">{article.metaDescription}</p>
        </header>

        {/* Above-the-fold quick comparison table */}
        {article.comparisonTable && (
          <section className="mb-8 overflow-x-auto rounded-2xl border border-[#e7dfd3] bg-white shadow-sm">
            <div className="border-b border-[#e7dfd3] bg-[#1f4d3a] px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white">
              Quick Top-Pick Comparison
            </div>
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
          </section>
        )}

        {/* Realistic WebP photo (< 100 KB) */}
        {article.image && (
          <figure className="mb-8 overflow-hidden rounded-2xl border border-[#e7dfd3] bg-white shadow-sm">
            <img
              src={article.image.src}
              alt={article.image.alt}
              width={article.image.width}
              height={article.image.height}
              className="h-auto w-full object-cover"
            />
          </figure>
        )}

        {/* Primary Amazon CTA Card */}
        {article.amazonCards[0] && <AmazonProductCard product={article.amazonCards[0]} />}

        {/* Detailed Product Reviews */}
        {article.products && article.products.length > 0 && (
          <section className="my-10 space-y-6">
            <h2 className="font-display text-2xl font-extrabold text-[#1a1815]">
              Detailed Product Reviews &amp; Sizing Breakdown
            </h2>
            {article.products.map((prod, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#e7dfd3] bg-white p-6 shadow-sm"
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#f5efe6] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#946a25]">
                    {prod.badge}
                  </span>
                  <span className="text-xs font-semibold text-[#1f4d3a]">
                    Best for: {prod.bestFor}
                  </span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#1a1815]">{prod.name}</h3>
                <p className="mt-1 text-xs font-medium text-[#5c554c]">Specs: {prod.specs}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#1a1815]">{prod.summary}</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-[#f5efe6]/60 p-3.5">
                    <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[#1f4d3a]">
                      Pros
                    </p>
                    <ul className="space-y-1 text-xs text-[#1a1815]">
                      {prod.pros.map((pro, i) => (
                        <li key={i}>+ {pro}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-xl bg-[#fcfaf7] p-3.5 border border-[#e7dfd3]">
                    <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[#946a25]">
                      Cons
                    </p>
                    <ul className="space-y-1 text-xs text-[#5c554c]">
                      {prod.cons.map((con, i) => (
                        <li key={i}>- {con}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* Buying Guide & Additional Sections */}
        <div className="prose prose-stone max-w-none prose-headings:font-display prose-headings:font-bold prose-headings:text-[#1a1815]">
          {article.buyingGuide && (
            <section className="mb-8">
              <h2>{article.buyingGuide.heading}</h2>
              {article.buyingGuide.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </section>
          )}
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
            </section>
          ))}
        </div>

        {article.amazonCards[1] && <AmazonProductCard product={article.amazonCards[1]} />}

        {article.faqs.length > 0 && (
          <section className="mt-10 rounded-2xl border border-[#e7dfd3] bg-white p-6">
            <h2 className="mb-4 font-display text-2xl font-bold text-[#1a1815]">
              Buyer Frequently Asked Questions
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
              Related Guides in {cluster?.shortName}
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
