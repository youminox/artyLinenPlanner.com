"use client";

import { useEffect, useState } from "react";
import {
  AmazonProductRecommendation,
  AmazonStoreRegion,
  buildAmazonUrl,
  detectAmazonRegion,
} from "@/lib/amazon";

export default function AmazonProductCard({
  product,
}: {
  product: AmazonProductRecommendation;
}) {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");

  useEffect(() => {
    setRegion(detectAmazonRegion());
  }, []);

  const href = buildAmazonUrl(product, region);
  const storeLabel = region === "ES" ? "Amazon.es" : "Amazon.com";

  return (
    <aside className="spot my-6 rounded-2xl border border-[#e7dfd3] bg-white p-5 shadow-sm transition hover:border-[#b8893a]/60">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <span className="inline-block rounded-full bg-[#f5efe6] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#946a25]">
            {product.badge}
          </span>
          <h3 className="font-display text-lg font-bold text-[#1a1815]">{product.title}</h3>
          <p className="text-sm text-[#5c554c]">{product.subtitle}</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#1f4d3a]">
            {product.features.map((feat, i) => (
              <li key={i} className="flex items-center gap-1">
                <span aria-hidden="true">✓</span>
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="shrink-0">
          <a
            href={href}
            target="_blank"
            rel="sponsored nofollow noopener noreferrer"
            data-magnetic
            className="btn btn-gold text-sm"
          >
            {product.ctaLabel || `Check on ${storeLabel}`}
          </a>
          <p className="mt-1.5 text-center text-[11px] text-[#5c554c]">
            Store: {storeLabel} (Affiliate)
          </p>
        </div>
      </div>
    </aside>
  );
}
