import type { Metadata } from "next";
import { OWNER_EMAIL, OWNER_LOCATION, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service for ${SITE_NAME}, owned by ${OWNER_NAME}.`,
  alternates: { canonical: `${SITE_URL}/terms-of-service` },
};

export default function TermsOfServicePage() {
  return (
    <div className="wrap py-10">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ label: "Terms of Service" }]} />
        <h1 className="font-display text-3xl font-extrabold text-[#1a1815]">
          Terms of Service
        </h1>
        <div className="prose prose-stone mt-6 max-w-none">
          <p>
            By accessing <strong>{SITE_NAME}</strong> ({SITE_URL}), operated by{" "}
            <strong>{OWNER_NAME}</strong> ({OWNER_LOCATION}, {OWNER_EMAIL}), you agree to be
            bound by these Terms of Service.
          </p>
          <h2>1. Informational &amp; Planning Purpose</h2>
          <p>
            All tablecloth sizing formulas, drop-height calculations, unit estimates, and event
            linen cost projections are provided for planning and informational purposes. Always
            verify exact table dimensions (including beveled edges, folding thickness, and leg
            clearance) before placing bulk commercial orders.
          </p>
          <h2>2. Intellectual Property</h2>
          <p>
            All original guides, calculators, comparison tables, and visual assets published on{" "}
            {SITE_NAME} are the property of {OWNER_NAME} and may not be scraped, republished, or
            redistributed without written permission.
          </p>
          <h2>3. External Retailers</h2>
          <p>
            Product availability, pricing, shipping, and returns are governed by the respective
            retailer (such as Amazon.com or Amazon.es) at the time of purchase.
          </p>
        </div>
      </div>
    </div>
  );
}
