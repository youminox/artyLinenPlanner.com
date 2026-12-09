import Link from "next/link";
import { CLUSTERS, SITE_NAME } from "@/lib/site";
import {
  getFeaturedInformationalMeta,
  getFeaturedTransactionalMeta,
} from "@/lib/articles";
import LinenCalculator from "@/components/LinenCalculator";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const featuredTransactional = getFeaturedTransactionalMeta(6);
  const featuredInformational = getFeaturedInformationalMeta(6);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[#e7dfd3] bg-gradient-to-b from-[#f5efe6] via-[#fcfaf7] to-[#fcfaf7] py-14 sm:py-20">
        <div className="wrap">
          <div className="mx-auto max-w-3xl text-center" data-reveal>
            <span className="inline-block rounded-full border border-[#b8893a]/40 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#946a25]">
              For Wedding Planners, Caterers &amp; Family Hosts
            </span>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-tight text-[#1a1815] sm:text-5xl">
              Size Every Tablecloth, Calculate Quantities &amp; Dress Your Event on Budget
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#5c554c] sm:text-lg">
              Enter your round or rectangular table size, table height (30&quot;, 36&quot;, or
              42&quot;), and desired drop to get exact linen dimensions, spare unit counts, and
              real-world buying guides.
            </p>
          </div>

          <div className="mt-10" data-reveal>
            <LinenCalculator />
          </div>
        </div>
      </section>

      {/* How Table Height Changes Your Drop */}
      <section className="wrap py-16">
        <div className="mb-10 text-center" data-reveal>
          <span className="text-xs font-bold uppercase tracking-widest text-[#946a25]">
            The Height Factor
          </span>
          <h2 className="mt-2 font-display text-3xl font-extrabold text-[#1a1815]">
            Why Table Height Changes Every Tablecloth Measurement
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#5c554c]">
            A 120-inch round cloth hits the floor on a standard 30-inch dining table—but stops 6
            inches short on a 36-inch buffet counter and 12 inches short on a 42-inch highboy.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3" data-reveal>
          {[
            {
              height: '30" Standard Dining',
              formula: "Table Size + 60\" = Floor Length",
              example: '60" Round + (2 × 30") = 120" Round Cloth',
              note: "Ideal for seated wedding receptions, banquet halls, and family dinners.",
            },
            {
              height: '36" Counter & Buffet',
              formula: "Table Size + 72\" = Floor Length",
              example: '6ft (30"×72") + 72" = Needs custom/skirted or riser drop',
              note: "Used for elevated catering stations, carving tables, and dessert bars.",
            },
            {
              height: '42" Cocktail / Highboy',
              formula: "30\"/36\" Top + 84\" = Floor Tie",
              example: '30" Cocktail + 84" = 114" (120" Round ties cleanly)',
              note: "Requires 120\"–132\" round drapes with sash or stretch spandex covers.",
            },
          ].map((card) => (
            <div
              key={card.height}
              className="spot rounded-2xl border border-[#e7dfd3] bg-white p-6 shadow-sm"
            >
              <p className="font-display text-xl font-extrabold text-[#1f4d3a]">
                {card.height}
              </p>
              <p className="mt-2 text-xs font-bold uppercase tracking-wider text-[#946a25]">
                {card.formula}
              </p>
              <p className="mt-3 rounded-xl bg-[#f5efe6] p-3 text-xs font-semibold text-[#1a1815]">
                {card.example}
              </p>
              <p className="mt-3 text-sm text-[#5c554c]">{card.note}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Transactional Buying Guides WITH Photos */}
      <section className="border-y border-[#e7dfd3] bg-[#f5efe6]/60 py-16">
        <div className="wrap">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#946a25]">
                Tested Buying Guides
              </span>
              <h2 className="mt-1 font-display text-3xl font-extrabold text-[#1a1815]">
                Top-Rated Tablecloths, Runners, Napkins &amp; Clips
              </h2>
            </div>
            <Link
              href="/category/round-tablecloths"
              className="text-sm font-bold text-[#1f4d3a] hover:underline"
            >
              Browse All Categories &rarr;
            </Link>
          </div>

          {featuredTransactional.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" data-reveal>
              {featuredTransactional.map((item) => (
                <Link
                  key={item.slug}
                  href={`/${item.slug}`}
                  className="spot group flex flex-col overflow-hidden rounded-2xl border border-[#e7dfd3] bg-white shadow-sm transition hover:border-[#b8893a]"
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
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#946a25]">
                        Buyer&apos;s Guide
                      </span>
                      <h3 className="mt-1 font-display text-lg font-bold text-[#1a1815] group-hover:text-[#1f4d3a]">
                        {item.title}
                      </h3>
                    </div>
                    <span className="mt-4 text-xs font-bold text-[#1f4d3a]">
                      Compare Picks &rarr;
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-[#e7dfd3] bg-white p-6 text-sm text-[#5c554c]">
              Featured transactional buying guides with photography will appear here as soon as
              the first batch completes.
            </p>
          )}
        </div>
      </section>

      {/* Informational Sizing Guides (No Images) */}
      {featuredInformational.length > 0 && (
        <section className="wrap py-16">
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-widest text-[#946a25]">
              Sizing &amp; Planning Library
            </span>
            <h2 className="mt-1 font-display text-3xl font-extrabold text-[#1a1815]">
              Essential Event Linen Sizing &amp; Care Guides
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-reveal>
            {featuredInformational.map((item) => (
              <Link
                key={item.slug}
                href={`/${item.slug}`}
                className="spot rounded-2xl border border-[#e7dfd3] bg-white p-5 transition hover:border-[#1f4d3a]"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1f4d3a]">
                  Sizing Guide
                </span>
                <h3 className="mt-1.5 font-display text-base font-bold text-[#1a1815]">
                  {item.title}
                </h3>
                <p className="mt-2 text-xs text-[#5c554c]">{item.searchIntentSummary}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* All 8 Semantic Clusters */}
      <section className="wrap pb-10">
        <div className="mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-[#946a25]">
            Explore by Category
          </span>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-[#1a1815]">
            {SITE_NAME} Topic Silos
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-reveal>
          {CLUSTERS.map((c) => (
            <Link
              key={c.slug}
              href={`/category/${c.slug}`}
              className="spot rounded-2xl border border-[#e7dfd3] bg-white p-5 transition hover:border-[#b8893a]"
            >
              <span className="inline-block rounded-full bg-[#f5efe6] px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#946a25]">
                {c.badge}
              </span>
              <h3 className="mt-2 font-display text-base font-bold text-[#1a1815]">
                {c.shortName}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5c554c]">{c.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
