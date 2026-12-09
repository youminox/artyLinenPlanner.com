import type { Metadata } from "next";
import { OWNER_EMAIL, OWNER_LOCATION, OWNER_NAME, SITE_NAME, SITE_URL } from "@/lib/site";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${SITE_NAME}, operated by ${OWNER_NAME}.`,
  alternates: { canonical: `${SITE_URL}/privacy-policy` },
};

export default function PrivacyPolicyPage() {
  return (
    <div className="wrap py-10">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ label: "Privacy Policy" }]} />
        <h1 className="font-display text-3xl font-extrabold text-[#1a1815]">Privacy Policy</h1>
        <div className="prose prose-stone mt-6 max-w-none">
          <p>
            This Privacy Policy describes how <strong>{SITE_NAME}</strong>, owned and operated by{" "}
            <strong>{OWNER_NAME}</strong>, domiciled in {OWNER_LOCATION} (contact email:{" "}
            <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>), collects, uses, and protects
            information when you visit {SITE_URL}.
          </p>
          <h2>1. Information We Collect</h2>
          <p>
            Our tablecloth size calculator runs locally in your browser without requiring account
            registration. When you use our online Linen Advisor chat widget, your messages and a
            random anonymous visitor identifier are stored in our database so we can respond to
            your sizing and product questions and improve our service.
          </p>
          <h2>2. Cookies, Analytics &amp; Advertising</h2>
          <p>
            We use Google AdSense Auto Ads and standard analytics technologies to measure site
            performance and display relevant advertising. Third-party vendors, including Google,
            use cookies to serve ads based on a user&apos;s prior visits to this website or other
            websites. You may opt out of personalized advertising by visiting Google Ads Settings.
          </p>
          <h2>3. Affiliate Links</h2>
          <p>
            Clicking on Amazon product links may set a standard Amazon Associates referral cookie
            so Amazon can attribute qualifying purchases to {SITE_NAME}.
          </p>
          <h2>4. Your Rights &amp; Contact</h2>
          <p>
            To request access, correction, or deletion of chat session data, please email{" "}
            <a href={`mailto:${OWNER_EMAIL}`}>{OWNER_EMAIL}</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
