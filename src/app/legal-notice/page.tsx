import type { Metadata } from "next";
import { OWNER_EMAIL, OWNER_LOCATION, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Legal Notice & Contact",
  description: `Legal ownership and contact details for ${SITE_NAME}.`,
  alternates: { canonical: `${SITE_URL}/legal-notice` },
};

export default function LegalNoticePage() {
  return (
    <div className="wrap py-10">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ label: "Legal Notice & Contact" }]} />
        <h1 className="font-display text-3xl font-extrabold text-[#1a1815]">
          Legal Notice &amp; Contact
        </h1>
        <div className="prose prose-stone mt-6 max-w-none">
          <p>
            In compliance with applicable digital transparency regulations, the following
            information identifies the owner and publisher of <strong>{SITE_NAME}</strong> (
            {SITE_URL}):
          </p>
          <ul>
            <li>
              <strong>Owner / Publisher:</strong> {OWNER_NAME}
            </li>
            <li>
              <strong>Domicile:</strong> {OWNER_LOCATION}
            </li>
            <li>
              <strong>Contact Email:</strong>{" "}
              <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>
            </li>
            <li>
              <strong>Domain:</strong> {SITE_URL}
            </li>
          </ul>
          <h2>Contact Us</h2>
          <p>
            For editorial inquiries, sizing corrections, partnership requests, or legal notices,
            please write to <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
