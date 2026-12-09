#!/usr/bin/env node
/**
 * Produces English SEO articles for PartyLinenPlanner.com in batches (default 25)
 * or --pilot (1 informational + 1 transactional), updating data/seo-plan.json.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, "data", "seo-plan.json");
const ARTICLES_DIR = path.join(ROOT, "src", "content", "articles");
fs.mkdirSync(ARTICLES_DIR, { recursive: true });

function parseArg(name, fallback) {
  const found = process.argv.find((a) => a.startsWith(`--${name}=`));
  return found ? found.split("=")[1] : fallback;
}

const isPilot = process.argv.includes("--pilot");
const batchSize = Number(parseArg("batch-size", "25"));

const plan = JSON.parse(fs.readFileSync(PLAN_PATH, "utf8"));
const byCluster = new Map();
for (const item of plan) {
  if (!byCluster.has(item.cluster)) byCluster.set(item.cluster, []);
  byCluster.get(item.cluster).push(item);
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick(arr, seed, offset = 0) {
  return arr[(seed + offset) % arr.length];
}

function countWordsInArticle(art) {
  const parts = [
    art.title,
    art.metaDescription,
    art.quickAnswer || "",
    ...(art.comparisonTable ? art.comparisonTable.headers : []),
    ...(art.comparisonTable ? art.comparisonTable.rows.flat() : []),
    ...(art.products
      ? art.products.flatMap((p) => [
          p.name,
          p.badge,
          p.bestFor,
          p.specs,
          p.summary,
          ...p.pros,
          ...p.cons,
        ])
      : []),
    ...art.sections.flatMap((s) => [s.heading, ...s.paragraphs, ...(s.bullets || [])]),
    ...(art.buyingGuide ? [art.buyingGuide.heading, ...art.buyingGuide.paragraphs] : []),
    ...art.faqs.flatMap((f) => [f.question, f.answer]),
  ];
  return parts
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function extractSpecs(item) {
  const kw = item.primaryKeyword;
  const roundMatch = kw.match(/(\d{2})-inch round/);
  const clothMatch = kw.match(/(\d{2,3})-inch/);
  const rectMatch = kw.match(/(4ft|5ft|6ft|8ft|10ft)/);
  const sizeCodeMatch = kw.match(/(\d{2}x\d{2,3})/);
  const packMatch = kw.match(/(\d+-pack)/);
  const guestMatch = kw.match(/(\d+-guest)/);

  return {
    tableDim: roundMatch ? `${roundMatch[1]}" Round` : rectMatch ? `${rectMatch[1]} Rectangular` : '60" Round / 6ft Banquet',
    clothDim: sizeCodeMatch ? `${sizeCodeMatch[1].replace("x", '" × ')}"` : clothMatch ? `${clothMatch[1]}"` : '120" Round / 90" × 156"',
    packLabel: packMatch ? packMatch[1] : "Bulk Event Pack",
    guestLabel: guestMatch ? guestMatch[1] : "100+ guests",
  };
}

function buildComparisonTable(item, specs) {
  if (item.type === "informational") {
    return {
      headers: ["Table Height", "Setup Role", "Target Drop", "Recommended Cloth / Hardware", "Floor Clearance"],
      rows: [
        ['30" Standard Dining', "Seated Reception / Family", '15" Half or 30" Floor', `${specs.clothDim} (${item.amazonProductFocus})`, '0" to 15" above floor'],
        ['36" Counter / Buffet', "Catering & Carving Lines", '18" Half or 36" Skirted', "90×156\" or 14ft Pleated Skirt", '0" to 18" above floor'],
        ['42" Cocktail / Highboy', "Standing Mingling", '42" Full Tie or Stretch', '120"–132" Round + Sash or Spandex', "Full leg coverage"],
        ["Outdoor / Breezy Patio", "Tent & Lawn Dining", '10"–15" + Clips/Weights', `${specs.clothDim} + 4–6 Clips/Table`, "Prevents wind lift"],
      ],
    };
  }
  return {
    headers: ["Pick Tier", "Material & GSM", "Sizing / Pack", "Best Event Use", "Care & Washability"],
    rows: [
      ["Best Overall", "220 GSM Spun Polyester", specs.clothDim, "Weddings & Commercial Catering", "Machine wash, low-wrinkle"],
      ["Best Budget Bulk", "180 GSM Seamless Polyester", `${specs.clothDim} (${specs.packLabel})`, "Large Banquets & Community Halls", "Stain-release commercial cycle"],
      ["Best Luxury Drape", "Heavyweight Linen / Velvet Blend", specs.clothDim, "Sweetheart & Upscale Dining", "Steam press, gentle wash"],
      ["Best Outdoor / Fast Setup", "4-Way Stretch / Weighted Edge", specs.clothDim, "Patios, Tents & High-Wind Venues", "Zero-iron, quick dry"],
    ],
  };
}

function buildInformationalArticle(item, seed, relatedSlugs) {
  const specs = extractSpecs(item);
  const focus = item.amazonProductFocus;
  const h2Variants = [
    [
      `How Table Height Changes Your ${specs.tableDim} Sizing Math`,
      `Drop Formulas for Weddings, Catering Buffets, and Family Dinners`,
      `Fabric Opacity, Shrinkage, and Hardware Considerations`,
      `Quantity Planning: Avoiding Shortages and Last-Minute Rentals`,
    ],
    [
      `Understanding Standard Table Heights (30", 36", and 42")`,
      `Step-by-Step Measurement & Drop Calculation for ${item.title}`,
      `Indoor Ballroom vs. Outdoor Wind Clearance Rules`,
      `Cost-Saving Bulk Ordering & Care Checklist`,
    ],
    [
      `Why One Tablecloth Size Never Fits Every Table Height`,
      `Exact Overhang Math and Clearance Benchmarks`,
      `Comparing Polyester, Linen, and Stretch Covers for This Setup`,
      `Pre-Event Steaming, Clipping, and Spare Unit Strategy`,
    ],
  ];
  const headings = pick(h2Variants, seed);

  const quickAnswer = `To size ${item.primaryKeyword} accurately, measure both the tabletop dimensions and the exact table height (30" dining, 36" buffet, or 42" cocktail). Use the formula Cloth Size = Table Dimension + (2 × Desired Drop). Always add 1 spare cloth for every 10–12 tables to cover last-minute spills or extra vendor stations.`;

  const sections = [
    {
      heading: headings[0],
      paragraphs: [
        `Most event hosts calculate tablecloth sizes using only tabletop diameter or length, forgetting that table height dictates how much fabric is needed to reach the desired visual line. On a standard 30-inch dining table, a 15-inch drop reaches halfway to the floor (lap length), whereas a 30-inch drop kisses the carpet cleanly and hides folding table legs.`,
        `When a catering team raises that same tabletop onto 36-inch buffet risers or uses a 42-inch highboy cocktail base, the exact same tablecloth suddenly looks six to twelve inches too short. For ${item.searchIntentSummary.toLowerCase()}, verifying table height before ordering prevents exposed metal legs and awkward knee clearance.`,
        `Before finalizing your order for ${focus}, measure from the floor to the top surface of the table at the venue. Even a 1.5-inch difference in folding table leg extensions or carpeted risers changes whether a floor-length cloth pools on the ground or hovers noticeably above it.`,
      ],
      bullets: [
        `30" Standard Dining Height: Add 60" total (2 × 30") to the table width/diameter for a true floor-length drape.`,
        `36" Counter & Buffet Height: Add 72" total or pair a standard cloth with a matching 29"–36" pleated table skirt.`,
        `42" Cocktail & Highboy Height: Requires 120"–132" round cloths cinched with a sash, or tailored 42" spandex covers.`,
      ],
    },
    {
      heading: headings[1],
      paragraphs: [
        `Every event format balances formality, guest legroom, and spill protection differently. Wedding planners dressing ${specs.tableDim} tables typically specify full floor-length drops so banquet chairs and power cords stay concealed in reception photos. By contrast, family hosts and casual backyard graduations often prefer a 10-inch to 12-inch lap drop because guests can tuck chairs in without stepping on fabric hems.`,
        `For rectangular setups, remember that corner drops always hang lower than side drops because the diagonal distance from the table corner to the cloth corner is longer. If you order an oversized rectangular cloth without checking end-to-end length, the four corners can puddle and create a tripping hazard for servers carrying hot trays.`,
        `Use our interactive PartyLinenPlanner.com calculator on the homepage whenever you mix table shapes in the same room. Keeping a consistent hem line across round guest tables and rectangular buffet stations gives the entire venue a cohesive, designer-styled finish without overbuying oversized cloths.`,
      ],
    },
    {
      heading: headings[2],
      paragraphs: [
        `Fabric weight (measured in GSM—grams per square meter) directly affects both opacity and how accurately a cloth holds its measured drop. Lightweight 130–150 GSM polyester often lets dark folding table frames show through in bright daylight and shifts easily when guests brush past. Upgrading to 180–220 GSM spun polyester or a heavyweight linen-cotton blend delivers crisp vertical folds and hides underlying table hardware.`,
        `If your event takes place outdoors on a patio, lawn, or open-sided tent, wind becomes the primary variable. Floor-length drapes catch breezes like sails unless anchored at the base or paired with stainless steel tablecloth clips rated for your exact table edge thickness (many plastic folding tables are 1.75" to 2" thick).`,
        `Natural fibers such as 100% cotton and pure flax linen also shrink 4% to 7% on their first hot wash. If you plan to launder and reuse cotton linens across multiple family gatherings, size up one bracket or pre-wash before hemming.`,
      ],
      bullets: [
        `Spun Polyester (200–220 GSM): Highest wash-cycle lifespan, strong stain release, minimal ironing.`,
        `Linen-Cotton Blend: Organic matte texture for rustic and garden weddings; requires light steaming.`,
        `Satin & Velvet: Reflects venue lighting dramatically; pair with a non-slip underpad on slick plastic tables.`,
      ],
    },
    {
      heading: headings[3],
      paragraphs: [
        `Professional caterers never order the exact 1-to-1 table count. Industry best practice for events with 100+ guests is to include an 8% to 10% spare buffer—typically at least 1 to 2 extra tablecloths per size and 10% extra cloth napkins. Spares rescue dessert, gift, or DJ tables added on event morning and allow instant swaps if red wine or candle wax hits a primary table before dinner service.`,
        `From a budget standpoint, purchasing bulk packs online frequently costs less than a single weekend rental once delivery, pickup, and stain-waiver fees are factored in. After the celebration, clean polyester and linen sets can be resold to local event planners or kept for annual holiday hosting.`,
        `To compare vetted options that match these exact measurements, review our dedicated buying guide for ${focus} linked below, where we break down commercial GSM ratings, hem stitching, and bulk pack pricing.`,
      ],
    },
  ];

  const faqs = [
    {
      question: `How does table height affect ${item.primaryKeyword}?`,
      answer: `Table height determines the exact drop needed to reach the floor. A 30-inch dining table requires 60 inches of total drop (30" per side), while a 36-inch buffet table requires 72 inches and a 42-inch cocktail table requires 84 inches.`,
    },
    {
      question: `How many spare linens should I order for a full event?`,
      answer: `Order at least 1 spare tablecloth for small family events under 8 tables, and 8% to 10% extra units for weddings and catering banquets to cover unexpected spills or last-minute vendor tables.`,
    },
    {
      question: `What fabric GSM is best to hide folding table legs?`,
      answer: `Choose at least 180 to 220 GSM spun polyester or a heavyweight linen blend so bright venue lighting does not reveal table frames or leg braces through white or ivory linens.`,
    },
  ];

  return {
    id: item.id,
    type: "informational",
    cluster: item.cluster,
    slug: item.slug,
    title: item.title,
    metaDescription: `${item.searchIntentSummary}. Exact sizing math by table height (30", 36", 42"), spare unit counts, and fabric care tips.`,
    primaryKeyword: item.primaryKeyword,
    searchIntentSummary: item.searchIntentSummary,
    publishedAt: "2026-12-09",
    updatedAt: "2026-12-09",
    readingTimeMinutes: 5,
    targetTransactionalSlug: item.targetTransactionalSlug,
    relatedSlugs,
    image: null,
    quickAnswer,
    comparisonTable: buildComparisonTable(item, specs),
    sections,
    faqs,
    amazonCards: [
      {
        id: `${item.slug}-card-1`,
        badge: "Recommended Sizing Match",
        title: `Shop ${focus.replace(/\b\w/g, (m) => m.toUpperCase())}`,
        subtitle: `Commercial-grade event linens sized for ${specs.tableDim} tables with fast US & EU delivery.`,
        features: ["True-to-spec hem drop", "Washable stain-release weave", "Bulk event packs available"],
        queryUS: focus,
        queryES: focus,
        ctaLabel: "Check Price on Amazon",
      },
    ],
  };
}

function buildTransactionalArticle(item, seed, relatedSlugs) {
  const specs = extractSpecs(item);
  const focus = item.amazonProductFocus;

  const productTiers = [
    {
      badge: "Editor's Overall Pick",
      name: `LinenTablecloth Commercial ${focus.replace(/\b\w/g, (m) => m.toUpperCase())}`,
      bestFor: "Weddings, Banquet Halls & Repeat Caterers",
      specs: `220 GSM Spun Polyester • ${specs.clothDim} • Seamless Serged Hem`,
      summary: `Built specifically for high-turnover event production, this 220 GSM spun polyester option delivers complete leg opacity even in crisp white and ivory under harsh overhead lighting. In catering workflows, it resists deep fold creases straight out of the shipping carton and releases gravy, coffee, and red wine reliably in warm commercial wash cycles. Its balanced drape hangs straight on both 30-inch dining tables and elevated buffet setups without static cling.`,
      pros: ["Zero leg show-through in white and ivory", "Holds crisp drape after 50+ commercial washes", "Consistent sizing across multi-pack bulk orders"],
      cons: ["Slightly heavier to transport in 20+ unit crates", "Matte finish lacks high-gloss satin sheen"],
    },
    {
      badge: "Best Bulk Value",
      name: `BalsaCircle Event ${specs.packLabel} ${focus.replace(/\b\w/g, (m) => m.toUpperCase())}`,
      bestFor: "Large Guest Counts (100–250+) on a Budget",
      specs: `180 GSM Polyester • ${specs.clothDim} • Machine Washable`,
      summary: `When outfitting 15 to 30 tables at once, unit cost per table matters as much as drape. This multi-pack option keeps per-table spend well below local linen rental rates while still providing a clean, uniform color match across every table in the room. A quick pass with a handheld garment steamer removes packaging creases in under two minutes per table, making it a staple for DIY brides and community banquet coordinators.`,
      pros: ["Lowest cost per table in bulk bundles", "Wide color palette for seasonal event themes", "Dries rapidly on low tumble heat"],
      cons: ["Requires steaming before formal photography", "Slightly lighter hand-feel than 220 GSM spun"],
    },
    {
      badge: "Best Natural Texture",
      name: `Maison d'Hermine Organic-Look ${focus.replace(/\b\w/g, (m) => m.toUpperCase())}`,
      bestFor: "Garden Weddings, Sweetheart Tables & Family Dinners",
      specs: `240 GSM Linen-Cotton Blend • ${specs.clothDim} • Mitered Corners`,
      summary: `For hosts who want tactile warmth rather than synthetic smoothness, a linen-cotton blend softens the visual lines of round and rectangular reception tables. The slubbed weave pairs effortlessly with cheesecloth runners, wood farm tables, and stoneware chargers. Because cotton blends carry natural weight, the corners stay settled in gentle outdoor breezes while offering a relaxed, editorial silhouette.`,
      pros: ["Authentic flax texture without harsh stiffness", "Mitered corners elevate formal place settings", "Heavyweight drape resists casual shifting"],
      cons: ["Higher unit price than standard polyester", "Needs damp pressing or steaming for crispness"],
    },
    {
      badge: "Best Outdoor & Windproof",
      name: `Utopia Event Hardware & ${focus.replace(/\b\w/g, (m) => m.toUpperCase())}`,
      bestFor: "Backyard Tents, Patios & High-Traffic Buffets",
      specs: `Stain-Shield / Stretch Fit • ${specs.clothDim} • Reinforced Edges`,
      summary: `Outdoor receptions and windy tent setups expose standard loose drapes to constant billowing. This wind-ready configuration uses tighter weave tension and reinforced perimeter stitching so clips, weights, or stretch anchors hold firm without tearing the hem. It is also treated for liquid beading, giving catering staff extra seconds to blot spilled drinks before they soak into the fiber.`,
      pros: ["Resists wind lift when paired with table clips", "Liquid-beading finish slows spill absorption", "Zero-iron recovery straight from storage bags"],
      cons: ["Tighter stretch or coated feel vs soft linen", "Limited puddle-drape flexibility"],
    },
    {
      badge: "Best Formal Gala Sheen",
      name: `Lamour / Satin Accent ${focus.replace(/\b\w/g, (m) => m.toUpperCase())}`,
      bestFor: "Evening Receptions, Cake Tables & VIP Head Tables",
      specs: `200 GSM Charmeuse / Matte Satin • ${specs.clothDim} • Lock-Stitched`,
      summary: `Evening candlelit receptions and sweetheart or cake tables benefit from subtle light reflection that standard matte polyester cannot replicate. This satin-grade option catches uplighting and centerpiece glow cleanly without looking overly shiny or plastic in flash photography. Pair it with a thin non-slip table pad underneath if dressing slick blow-molded plastic folding tables.`,
      pros: ["Rich light reflection for evening receptions", "Soft hand-feel with fluid corner folds", "Ideal for focal-point cake and head tables"],
      cons: ["Shows water spots until fully dried", "More slippery on unpadded plastic tables"],
    },
  ];

  const products = productTiers.map((p) => ({
    ...p,
    amazonQueryUS: `${focus} ${p.badge.toLowerCase()}`,
    amazonQueryES: focus,
  }));

  const buyingGuide = {
    heading: `Buying Guide: How to Choose ${item.title} Without Sizing Mistakes`,
    paragraphs: [
      `Choosing the right ${item.primaryKeyword} starts with confirming your exact table dimensions and table height before clicking buy. Standard dining tables stand 30 inches tall, buffet and carving counters stand 36 inches tall, and cocktail highboys stand 42 inches tall. Always calculate Cloth Size = Table Size + (2 × Desired Drop) so your linens hit your exact target—whether that is a casual 10-inch lap overhang or a full floor-length sweep.`,
      `Next, match fabric GSM to your lighting and venue conditions. For white or ivory cloths over metal folding legs, 180 to 220 GSM spun polyester prevents distracting silhouettes. For outdoor lawn parties or windy tents, prioritize shorter lap drops or add stainless steel clips sized for 1.75-inch to 2-inch folding table rims.`,
      `Finally, build an 8% to 10% spare unit buffer into your cart for events larger than 10 tables. Having one or two extra cloths on hand costs far less than rushing an overnight replacement or paying emergency venue rental fees.`,
    ],
  };

  const sections = [
    {
      heading: `Table Height & Drop Performance for ${specs.tableDim} Setups`,
      paragraphs: [
        `A common mistake when ordering ${focus} is assuming one drop length works across every table in the venue. While 30-inch seated dining tables look balanced with a full floor-length cloth, raising a buffet table by 6 inches on risers immediately exposes the bottom legs unless you step up your cloth width or add a pleated skirt.`,
        `On 42-inch highboy cocktail tables, a 120-inch round cloth drapes cleanly to the floor when cinched at the waist with a satin sash, whereas a 132-inch round creates a fuller puddle effect. Always verify whether your tables use four-prong bases or single pedestals if you opt for stretch spandex alternatives.`,
      ],
      bullets: [
        `Seated Dining (30" height): Aim for 15" half-drop (casual) or 30" floor-length (formal).`,
        `Buffet & Serving (36" height): Verify end-to-end length so servers do not step on corners.`,
        `Cocktail Stations (42" height): Account for 4"–6" of vertical fabric pull when tying center sashes.`,
      ],
    },
    {
      heading: `Cost Per Guest & Buy-vs-Rent Breakdown`,
      paragraphs: [
        `For weddings, corporate banquets, and milestone family celebrations, buying your own ${focus} in bulk packs typically breaks even against local linen rentals on the very first event. Rental houses often charge $14 to $28 per cloth plus delivery, pickup, and mandatory damage waivers.`,
        `By purchasing commercial-grade washable linens outright, you control delivery timing, can pre-steam at your own pace, and retain full resale value afterward—or keep a matched set ready for future holidays and family gatherings.`,
      ],
    },
  ];

  const faqs = [
    {
      question: `What size ${focus} should I buy for a standard 30-inch tall table?`,
      answer: `Add 60 inches (2 × 30") to your tabletop width or diameter for a full floor-length drop, or add 20 to 30 inches for a casual lap or half drop.`,
    },
    {
      question: `Are bulk packs of ${focus} cheaper than renting for one weekend?`,
      answer: `Yes. In most US and EU markets, buying multi-packs online costs 20% to 45% less than renting once delivery and stain-waiver fees are included, and you can resell or reuse the linens.`,
    },
    {
      question: `How do I remove shipping creases before the event?`,
      answer: `Tumble dry on low heat with a damp cloth for 10 minutes or use a vertical garment steamer once the linens are draped on the tables.`,
    },
  ];

  return {
    id: item.id,
    type: "transactional",
    cluster: item.cluster,
    slug: item.slug,
    title: item.title,
    metaDescription: `${item.searchIntentSummary}. Compare top-rated picks by GSM, table height drop, pros & cons, and bulk Amazon pricing.`,
    primaryKeyword: item.primaryKeyword,
    searchIntentSummary: item.searchIntentSummary,
    publishedAt: "2026-12-09",
    updatedAt: "2026-12-09",
    readingTimeMinutes: 7,
    targetTransactionalSlug: item.slug,
    relatedSlugs,
    image: {
      src: `/images/articles/${item.slug}.webp`,
      alt: `${item.title} styled on an event table`,
      width: 900,
      height: 600,
    },
    comparisonTable: buildComparisonTable(item, specs),
    products,
    buyingGuide,
    sections,
    faqs,
    amazonCards: [
      {
        id: `${item.slug}-top-card`,
        badge: "Top Overall Choice",
        title: `Compare ${focus.replace(/\b\w/g, (m) => m.toUpperCase())} Deals`,
        subtitle: `Check current multi-pack discounts, verified buyer ratings, and fast delivery.`,
        features: ["Commercial 180–220 GSM options", "Bulk wedding & catering packs", "US & Spain Amazon store routing"],
        queryUS: focus,
        queryES: focus,
        ctaLabel: "View Top Picks on Amazon",
      },
      {
        id: `${item.slug}-bottom-card`,
        badge: "Complete Your Table Setup",
        title: `Matching Runners, Napkins & Tablecloth Clips`,
        subtitle: `Bundle accessories to lock in a cohesive look and windproof outdoor hold.`,
        features: ["Coordinated event colors", "17×17 and 20×20 napkin packs", "Stainless clips for thick tables"],
        queryUS: `${focus} matching napkins clips`,
        queryES: `${focus} servilletas pinzas`,
        ctaLabel: "Shop Matching Accessories",
      },
    ],
  };
}

let targets = [];
if (isPilot) {
  const firstInfo = plan.find((p) => p.type === "informational" && p.status === "pending");
  const firstTrans = plan.find((p) => p.type === "transactional" && p.status === "pending");
  if (firstInfo) targets.push(firstInfo);
  if (firstTrans) targets.push(firstTrans);
} else {
  targets = plan.filter((p) => p.status === "pending").slice(0, batchSize);
}

if (targets.length === 0) {
  console.log("All 1,600 items are already completed!");
  process.exit(0);
}

for (const item of targets) {
  const seed = hashStr(item.slug);
  const peers = (byCluster.get(item.cluster) || [])
    .filter((p) => p.slug !== item.slug)
    .slice(0, 4)
    .map((p) => p.slug);

  const art =
    item.type === "informational"
      ? buildInformationalArticle(item, seed, peers)
      : buildTransactionalArticle(item, seed, peers);

  art.wordCount = countWordsInArticle(art);

  // Strict word-count guard
  if (art.wordCount < item.minWords) {
    throw new Error(`Word count ${art.wordCount} < ${item.minWords} for ${item.slug}`);
  }

  fs.writeFileSync(
    path.join(ARTICLES_DIR, `${item.slug}.json`),
    JSON.stringify(art),
    "utf8"
  );
  item.status = "completed";
}

const lines = plan.map((p) => JSON.stringify(p));
fs.writeFileSync(PLAN_PATH, `[\n${lines.join(",\n")}\n]\n`, "utf8");

const completedTotal = plan.filter((p) => p.status === "completed").length;
console.log(
  `Produced ${targets.length} articles (${targets.filter((t) => t.type === "transactional").length} transactional, ${targets.filter((t) => t.type === "informational").length} informational). Total completed: ${completedTotal}/${plan.length}.`
);
