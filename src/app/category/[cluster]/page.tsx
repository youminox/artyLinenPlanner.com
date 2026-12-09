import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { CLUSTER_MAP, SITE_URL } from "@/lib/site";
import { getCompletedArticlesMeta } from "@/lib/articles";
import Breadcrumbs from "@/components/Breadcrumbs";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ cluster: string }>;
}): Promise<Metadata> {
  const { cluster } = await params;
  const meta = CLUSTER_MAP.get(cluster);
  if (!meta) return {};
  return {
    title: meta.name,
    description: meta.description,
    alternates: { canonical: `${SITE_URL}/category/${meta.slug}` },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ cluster: string }>;
}) {
  const { cluster } = await params;
  const meta = CLUSTER_MAP.get(cluster);
  if (!meta) notFound();

  const items = getCompletedArticlesMeta().filter((a) => a.cluster === cluster);
  const informational = items.filter((a) => a.type === "informational");
  const transactional = items.filter((a) => a.type === "transactional").slice(0, 60);

  return (
    <div className="wrap py-10">
      <Breadcrumbs items={[{ label: meta.shortName }]} />

      <header className="mb-10 rounded-3xl border border-[#e7dfd3] bg-[#f5efe6] p-8">
        <span className="inline-block rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#946a25]">
          {meta.badge}
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold text-[#1a1815] sm:text-4xl">
          {meta.name}
        </h1>
        <p className="mt-3 max-w-2xl text-base text-[#5c554c]">{meta.description}</p>
      </header>

      {informational.length > 0 && (
        <section className="mb-12">
          <h2 className="mb-4 font-display text-2xl font-bold text-[#1a1815]">
            Sizing, Height &amp; Planning Guides
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {informational.map((item) => (
              <Link
                key={item.slug}
                href={`/${item.slug}`}
                className="rounded-2xl border border-[#e7dfd3] bg-white p-5 transition hover:border-[#1f4d3a]"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1f4d3a]">
                  Sizing Guide
                </span>
                <h3 className="mt-1 font-display text-base font-bold text-[#1a1815]">
                  {item.title}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}

      {transactional.length > 0 && (
        <section>
          <h2 className="mb-4 font-display text-2xl font-bold text-[#1a1815]">
            Product Reviews &amp; Buyer&apos;s Guides
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {transactional.map((item) => (
              <Link
                key={item.slug}
                href={`/${item.slug}`}
                className="group overflow-hidden rounded-2xl border border-[#e7dfd3] bg-white shadow-sm transition hover:border-[#b8893a]"
              >
                <div className="aspect-[3/2] w-full overflow-hidden bg-[#f5efe6]">
                  <img
                    src={`/images/articles/${item.slug}.webp`}
                    alt={item.title}
                    width={600}
                    height={400}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-4">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#946a25]">
                    Buyer&apos;s Guide
                  </span>
                  <h3 className="mt-1 font-display text-base font-bold text-[#1a1815] group-hover:text-[#1f4d3a]">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
