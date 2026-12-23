import Link from "next/link";
import { CLUSTERS, OWNER_EMAIL, SITE_NAME } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#e7dfd3] bg-[#1a1815] text-[#e7dfd3]">
      <div className="wrap py-14">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3">
            <div className="font-display text-xl font-extrabold text-white">
              PartyLinen<span className="text-[#c99a49]">Planner</span>.com
            </div>
            <p className="text-sm leading-relaxed text-[#b8afa2]">
              Precision tablecloth sizing, drop-height math, and commercial linen buying guides
              for wedding planners, catering teams, and family events.
            </p>
            <p className="text-xs text-[#9c9284]">
              Official contact:{" "}
              <a href={`mailto:${OWNER_EMAIL}`} className="underline hover:text-white">
                {OWNER_EMAIL}
              </a>
            </p>
          </div>

          <div>
            <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-white">
              Linen Guides
            </h3>
            <ul className="space-y-2 text-sm text-[#b8afa2]">
              {CLUSTERS.slice(0, 4).map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className="hover:text-white">
                    {c.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-white">
              Accessories &amp; Bulk
            </h3>
            <ul className="space-y-2 text-sm text-[#b8afa2]">
              {CLUSTERS.slice(4).map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className="hover:text-white">
                    {c.shortName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-3 font-display text-sm font-bold uppercase tracking-wider text-white">
              Legal &amp; Disclosure
            </h3>
            <ul className="space-y-2 text-sm text-[#b8afa2]">
              <li>
                <Link href="/privacy-policy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms-of-service" className="hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/affiliate-disclosure" className="hover:text-white">
                  Amazon Affiliate Disclosure
                </Link>
              </li>
              <li>
                <Link href="/legal-notice" className="hover:text-white">
                  Legal Notice &amp; Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/10 pt-6 text-xs text-[#9c9284] sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {SITE_NAME}. This website is owned by{" "}
            <Link
              href="/carlos-eden-lingan-borja"
              className="font-semibold text-white underline decoration-[#c99a49]/70 underline-offset-2 hover:text-[#c99a49]"
            >
              CARLOS EDEN LINGAN BORJA
            </Link>
            .
          </p>
          <p>
            As an Amazon Associate, {SITE_NAME} earns from qualifying purchases.
          </p>
        </div>
      </div>
    </footer>
  );
}
