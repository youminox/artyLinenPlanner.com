import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const PAGE_CANONICAL = `${SITE_URL}/carlos-eden-lingan-borja`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Owner & Publisher",
  description:
    "Official ownership disclosure, editorial accountability, business credentials, and direct contact for PartyLinenPlanner.com, published by Carlos Eden Lingan Borja (Charlie Lingan).",
  alternates: { canonical: PAGE_CANONICAL },
  openGraph: {
    type: "profile",
    url: PAGE_CANONICAL,
    title: "Carlos Eden Lingan Borja (Charlie Lingan) — Owner of PartyLinenPlanner.com",
    description:
      "Meet Carlos Eden Lingan Borja (Charlie Lingan), founder and legal publisher behind PartyLinenPlanner.com, dedicated to exact tablecloth sizing and event linen budgeting.",
  },
};

const ownerProfileSchema = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  "@id": `${PAGE_CANONICAL}#profilepage`,
  url: PAGE_CANONICAL,
  name: "Carlos Eden Lingan Borja (Charlie Lingan) — Owner of PartyLinenPlanner.com",
  inLanguage: "en-US",
  mainEntity: {
    "@type": "Person",
    "@id": `${SITE_URL}/#owner`,
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: "info@charlielingan.com",
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
    jobTitle: "Founder, Legal Owner & Editorial Director",
    description:
      "Digital entrepreneur and builder of established brands including You Minox, Venzzio, and Proflimsa; owner and editorial director of PartyLinenPlanner.com.",
  },
};

const PORTFOLIO_BRANDS = [
  {
    name: "You Minox",
    domainFocus: "Digital Commerce & Consumer Publishing",
    summary:
      "Independent digital commerce and buyer-guide operations focused on clear sizing standards, honest product comparisons, and reliable buyer education.",
  },
  {
    name: "Venzzio",
    domainFocus: "Brand Architecture & Quality Positioning",
    summary:
      "Commercial brand development centered on presentation standards, tactile material quality, and dependable customer expectations.",
  },
  {
    name: "Proflimsa",
    domainFocus: "Commercial Supply & Operational Management",
    summary:
      "Practical procurement and operational execution grounded in durable commercial supplies, bulk unit planning, and disciplined budget management.",
  },
];

export default function OwnerProfilePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ownerProfileSchema) }}
      />

      {/* Variant 1: Classic Warm-Linen Editorial Header + Vertical Story Stack */}
      <section className="border-b border-[#e7dfd3] bg-gradient-to-b from-[#f5efe6] via-[#fcfaf7] to-[#fcfaf7] py-12 sm:py-16">
        <div className="wrap">
          <div className="mx-auto max-w-4xl">
            <Breadcrumbs items={[{ label: "Carlos Eden Lingan Borja" }]} />

            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#b8893a]/35 bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#946a25]">
              Official Ownership &amp; Publisher Profile
            </div>

            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-[#1a1815] sm:text-5xl">
              Carlos Eden Lingan Borja{" "}
              <span className="text-[#1f4d3a]">(Charlie Lingan)</span>
            </h1>

            <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#5c554c] sm:text-lg">
              Founder, legal owner, and editorial director of{" "}
              <strong className="text-[#1a1815]">{SITE_NAME}</strong> — an independent
              planning resource built to calculate exact tablecloth dimensions, drop heights,
              unit counts, and commercial linen budgets for weddings, banquets, and family
              celebrations.
            </p>

            {/* Verification Ribbon */}
            <div className="mt-7 grid gap-3 rounded-2xl bg-[#1f4d3a] p-5 text-[#fcfaf7] sm:grid-cols-3">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#e5c17b]">
                  Legal Owner
                </div>
                <div className="mt-1 font-display text-sm font-bold text-white">
                  CARLOS EDEN LINGAN BORJA
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#e5c17b]">
                  Compliance Framework
                </div>
                <div className="mt-1 font-display text-sm font-bold text-white">
                  Google AdSense · Amazon Associates · E-E-A-T
                </div>
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#e5c17b]">
                  Direct Email
                </div>
                <div className="mt-1 font-display text-sm font-bold text-white">
                  info@charlielingan.com
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="wrap">
          <div className="mx-auto max-w-4xl space-y-8">
            {/* Section 1: Identity & Accountability */}
            <article className="rounded-3xl border border-[#e7dfd3] border-l-4 border-l-[#1f4d3a] bg-white p-7 shadow-sm sm:p-9 space-y-4">
              <div className="text-xs font-bold uppercase tracking-widest text-[#946a25]">
                Publisher Identification
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#1a1815] sm:text-3xl">
                Who Owns and Directs PartyLinenPlanner.com
              </h2>
              <p className="text-[#3f3a34] leading-relaxed">
                For complete reader clarity, <strong className="text-[#1a1815]">partylinenplanner.com</strong>{" "}
                is owned and operated by{" "}
                <strong className="text-[#1a1815]">
                  CARLOS EDEN LINGAN BORJA, better known as Charlie Lingan
                </strong>
                . As founder, legal owner, and editorial director, he oversees our sizing
                formulas, fabric comparison tables, bulk catering cost sheets, and sitewide
                monetization disclosures.
              </p>
              <p className="text-[#3f3a34] leading-relaxed">
                Every guide and calculator published on {SITE_NAME} is maintained to satisfy
                the transparency principles of <strong className="text-[#1a1815]">Google AdSense</strong>,
                the <strong className="text-[#1a1815]">Amazon Associates Operating Agreement</strong>,
                and Google&apos;s <strong className="text-[#1a1815]">E-E-A-T</strong>{" "}
                editorial quality guidelines. Advertising revenue and qualifying Amazon
                referral commissions support our free calculators without letting vendors dictate
                our sizing advice or fabric ratings.
              </p>
            </article>

            {/* Section 2: Real Niche Purpose */}
            <article className="rounded-3xl border border-[#e7dfd3] bg-[#f5efe6]/75 p-7 sm:p-9 space-y-4">
              <div className="text-xs font-bold uppercase tracking-widest text-[#1f4d3a]">
                Event Linen Mission
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#1a1815] sm:text-3xl">
                Why We Built PartyLinenPlanner.com for Tablecloth Sizing &amp; Event Linen Math
              </h2>
              <p className="text-[#3f3a34] leading-relaxed">
                Ordering tablecloths for a wedding reception, corporate banquet, or backyard
                celebration is one of the easiest places to make costly mistakes: a cloth that
                stops six inches shy of the floor exposes folding metal legs, while renting
                floor-length rounds for a single weekend often costs more than purchasing
                commercial-grade spun polyester linens outright.
              </p>
              <p className="text-[#3f3a34] leading-relaxed">
                {SITE_NAME} was created to give event planners, caterers, venue managers, and
                DIY hosts trustworthy numbers before they check out. We cover exact diameter
                and banquet formulas for round and rectangular tables across{" "}
                <strong className="text-[#1a1815]">
                  30-inch dining, 36-inch counter, and 42-inch highboy cocktail heights
                </strong>
                , break down GSM fabric weights across polyester, linen, satin, and velvet,
                and compare bulk unit counts for runners, 20×20 dinner napkins, stainless clips,
                and windproof outdoor weights so buyers save both setup stress and budget.
              </p>
            </article>

            {/* Section 3: Business Trajectory Credential Card (Zero External Links) */}
            <article className="rounded-3xl bg-[#1f4d3a] p-7 text-white shadow-md sm:p-9">
              <div className="text-xs font-bold uppercase tracking-widest text-[#e5c17b]">
                Entrepreneurial Credentials
              </div>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                Brand-Building Background Supporting Our Banquet Linen Guides
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#e7dfd3] sm:text-base">
                Charlie Lingan brings hands-on experience as a digital entrepreneur and builder
                of established commercial brands. Rather than publishing detached theory, his
                editorial approach draws directly on operational lessons from building and
                managing independent ventures across digital retail and commercial supply:
              </p>

              <div className="mt-6 grid gap-4 md:grid-cols-3">
                {PORTFOLIO_BRANDS.map((brand) => (
                  <div
                    key={brand.name}
                    className="rounded-2xl border border-white/15 bg-white/[0.07] p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-lg font-extrabold text-white">
                        {brand.name}
                      </span>
                      <span className="rounded-full bg-[#b8893a]/25 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f3d497]">
                        Brand
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs font-semibold text-[#e5c17b]">
                      {brand.domainFocus}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#e7dfd3]/90">
                      {brand.summary}
                    </p>
                  </div>
                ))}
              </div>
            </article>

            {/* Section 4: Single Official Dofollow Link to charlielingan.com */}
            <article className="rounded-3xl border border-[#b8893a]/40 bg-white p-7 shadow-sm sm:p-9 space-y-4">
              <div className="text-xs font-bold uppercase tracking-widest text-[#946a25]">
                Official Founder Hub
              </div>
              <h2 className="font-display text-2xl font-extrabold text-[#1a1815]">
                Official Website of the Founder Behind PartyLinenPlanner.com
              </h2>
              <p className="text-[#3f3a34] leading-relaxed">
                Event professionals, hospitality suppliers, and readers interested in exploring
                the wider portfolio of publishing sites, brand initiatives, and entrepreneurial
                projects directed by the founder of {SITE_NAME} can visit{" "}
                <a
                  href="https://charlielingan.com"
                  target="_blank"
                  rel="noopener"
                  className="font-bold text-[#1f4d3a] underline decoration-[#b8893a] underline-offset-4 hover:text-[#946a25]"
                >
                  charlielingan.com
                </a>{" "}
                for his official personal overview and ongoing work.
              </p>
              <div className="flex flex-wrap gap-4 pt-2 text-xs font-semibold text-[#5c554c]">
                <Link href="/legal-notice" className="underline hover:text-[#1f4d3a]">
                  Legal Notice
                </Link>
                <Link href="/affiliate-disclosure" className="underline hover:text-[#1f4d3a]">
                  Amazon Affiliate Disclosure
                </Link>
                <Link href="/privacy-policy" className="underline hover:text-[#1f4d3a]">
                  Privacy Policy
                </Link>
              </div>
            </article>

            {/* Section 5: Direct Official Contact */}
            <article className="rounded-3xl bg-[#1a1815] p-7 text-[#e7dfd3] sm:p-9">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-xl space-y-3">
                  <div className="text-xs font-bold uppercase tracking-widest text-[#c99a49]">
                    Direct Editorial &amp; Commercial Desk
                  </div>
                  <h2 className="font-display text-2xl font-extrabold text-white">
                    Tablecloth Sizing Feedback &amp; Direct Inquiries for PartyLinenPlanner.com
                  </h2>
                  <p className="text-sm leading-relaxed text-[#b8afa2]">
                    Have a question about an unusual banquet table dimension, noticed a drop
                    chart correction we should review, or want to reach out regarding a
                    commercial inquiry or editorial partnership for {SITE_NAME}? Write directly
                    to our verified email address.
                  </p>
                </div>

                <div className="shrink-0 rounded-2xl border border-white/15 bg-white/[0.06] p-5 sm:min-w-[260px]">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#9c9284]">
                    Official Contact Email
                  </div>
                  <a
                    href="mailto:info@charlielingan.com"
                    className="mt-1.5 inline-block font-display text-lg font-extrabold text-[#e5c17b] underline underline-offset-4 hover:text-white transition-colors break-all"
                  >
                    info@charlielingan.com
                  </a>
                  <p className="mt-2 text-xs text-[#9c9284]">
                    Direct channel for readers, event planners, and legal or business notices.
                  </p>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
