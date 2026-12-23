export const SITE_URL = "https://partylinenplanner.com";
export const SITE_NAME = "PartyLinenPlanner.com";
export const SITE_TAGLINE = "Tablecloth Size Calculator, Event Linen Budgets & Buying Guides";
export const ADSENSE_CLIENT = "ca-pub-1070738569472471";

export const OWNER_NAME = "CARLOS EDEN LINGAN BORJA";
export const OWNER_LOCATION = "Lima, Peru";
export const OWNER_EMAIL = "info@charlielingan.com";

export interface ClusterMeta {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  badge: string;
}

export const CLUSTERS: ClusterMeta[] = [
  {
    slug: "round-tablecloths",
    name: "Round Tablecloths by Size, Drop & Height",
    shortName: "Round Tablecloths",
    description:
      "Sizing formulas, drop charts, and buyer guides for 36-inch to 72-inch round tables across 30-inch, 36-inch, and 42-inch heights.",
    badge: "Round Tables",
  },
  {
    slug: "rectangular-tablecloths",
    name: "Rectangular & Banquet Tablecloths",
    shortName: "Rectangular & Banquet",
    description:
      "Exact 4ft, 6ft, and 8ft banquet tablecloth measurements, fitted covers, and box-pleated skirting for dining and buffet setups.",
    badge: "Banquet Tables",
  },
  {
    slug: "fabric-material-guides",
    name: "Tablecloths by Fabric & Material",
    shortName: "Fabrics & Materials",
    description:
      "GSM weight, stain resistance, wrinkle recovery, and drape comparisons across spun polyester, linen, satin, velvet, and vinyl.",
    badge: "Fabrics",
  },
  {
    slug: "table-runners",
    name: "Table Runners by Material, Length & Event",
    shortName: "Table Runners",
    description:
      "Cheesecloth, satin, burlap, sequin, and velvet runner sizing for rectangular and round event tables.",
    badge: "Runners",
  },
  {
    slug: "cloth-napkins",
    name: "Cloth Napkins & Napkin Rings",
    shortName: "Cloth Napkins",
    description:
      "17x17 and 20x20 dinner napkin packs, folding styles, and bulk catering counts for weddings and family gatherings.",
    badge: "Napkins",
  },
  {
    slug: "tablecloth-clips-weights",
    name: "Tablecloth Clips, Weights & Table Pads",
    shortName: "Clips & Weights",
    description:
      "Stainless steel clips for thick folding tables, windproof outdoor weights, and felt table protectors.",
    badge: "Clips & Hardware",
  },
  {
    slug: "cocktail-specialty-linens",
    name: "Cocktail, Highboy & Specialty Event Linens",
    shortName: "Cocktail & Highboy",
    description:
      "42-inch highboy spandex covers, tied 120-inch cocktail drapes, sweetheart tables, and cake table linens.",
    badge: "Cocktail & Specialty",
  },
  {
    slug: "bulk-catering-comparisons",
    name: "Bulk Catering Kits & Head-to-Head Comparisons",
    shortName: "Bulk & Comparisons",
    description:
      "Complete guest-count linen bundles (50 to 250+ guests) and buy-vs-rent cost breakdowns for planners and families.",
    badge: "Bulk & Compare",
  },
];

export const CLUSTER_MAP = new Map(CLUSTERS.map((c) => [c.slug, c]));

export const organizationLd = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#org`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  email: OWNER_EMAIL,
  founder: {
    "@type": "Person",
    name: "Carlos Eden Lingan Borja",
    alternateName: "Charlie Lingan",
    email: OWNER_EMAIL,
    url: "https://charlielingan.com",
    sameAs: ["https://charlielingan.com"],
  },
};
