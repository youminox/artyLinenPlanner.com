import type { Metadata } from "next";
import { OWNER_EMAIL, OWNER_LOCATION, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";
import { AMAZON_TAG_ES, AMAZON_TAG_US } from "@/lib/amazon";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Amazon Affiliate Disclosure",
  description: `FTC & Amazon Associates affiliate disclosure for ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/affiliate-disclosure` },
};

export default function AffiliateDisclosurePage() {
  return (
    <div className="wrap py-10">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ label: "Affiliate Disclosure" }]} />
        <h1 className="font-display text-3xl font-extrabold text-[#1a1815]">
          Amazon Affiliate Disclosure
        </h1>
        <div className="prose prose-stone mt-6 max-w-none">
          <p>
            <strong>{SITE_NAME}</strong> (owned and operated by <strong>{OWNER_NAME}</strong>,{" "}
            {OWNER_LOCATION}, email: <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>)
            participates in the Amazon Services LLC Associates Program and the Amazon EU
            Associates Programme, affiliate advertising programs designed to provide a means for
            sites to earn advertising fees by advertising and linking to Amazon.com (tracking ID:{" "}
            <code>{AMAZON_TAG_US}</code>) and Amazon.es (tracking ID: <code>{AMAZON_TAG_ES}</code>).
          </p>
          <p>
            <strong>As an Amazon Associate, {SITE_NAME} earns from qualifying purchases.</strong>{" "}
            This comes at no additional cost to you and helps fund our free tablecloth calculators,
            drop charts, and independent linen comparisons.
          </p>
        </div>
      </div>
    </div>
  );
}
