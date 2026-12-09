#!/usr/bin/env node
/**
 * Generates data/seo-plan.json (1 line per JSON object) with:
 * - 1,500 transactional articles (requiresImage: true, minWords: 1100)
 * - 100 informational articles (requiresImage: false, minWords: 850)
 * Total: 1,600 unique 1-to-1 search intents across 8 semantic clusters.
 */
import fs from "node:fs";
import path from "node:path";

const OUT_PATH = path.join(process.cwd(), "data", "seo-plan.json");
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const transItems = [];
const infoItems = [];
const usedSlugs = new Set();
const usedKeywords = new Set();

function addTransactional({ cluster, primaryKeyword, title, searchIntentSummary, amazonProductFocus, visualBrief }) {
  const slug = slugify(primaryKeyword);
  const normKw = primaryKeyword.toLowerCase().trim();
  if (usedSlugs.has(slug) || usedKeywords.has(normKw)) {
    throw new Error(`Duplicate transactional slug/keyword: ${slug} | ${normKw}`);
  }
  usedSlugs.add(slug);
  usedKeywords.add(normKw);
  transItems.push({
    id: `T${String(transItems.length + 1).padStart(4, "0")}`,
    type: "transactional",
    cluster,
    slug,
    primaryKeyword: normKw,
    searchIntentSummary,
    title,
    targetTransactionalSlug: slug,
    amazonProductFocus,
    minWords: 1100,
    requiresImage: true,
    uniqueVisualBrief: visualBrief,
    status: "pending",
  });
}

function addInformational({ cluster, primaryKeyword, title, searchIntentSummary, targetTransactionalSlug, amazonProductFocus }) {
  const slug = slugify(primaryKeyword);
  const normKw = primaryKeyword.toLowerCase().trim();
  if (usedSlugs.has(slug) || usedKeywords.has(normKw)) {
    throw new Error(`Duplicate informational slug/keyword: ${slug} | ${normKw}`);
  }
  usedSlugs.add(slug);
  usedKeywords.add(normKw);
  infoItems.push({
    id: `I${String(infoItems.length + 1).padStart(3, "0")}`,
    type: "informational",
    cluster,
    slug,
    primaryKeyword: normKw,
    searchIntentSummary,
    title,
    targetTransactionalSlug,
    amazonProductFocus,
    minWords: 850,
    requiresImage: false,
    uniqueVisualBrief: null,
    status: "pending",
  });
}

// Helper to build exact count per cluster from combinatorial axes
function buildClusterTransactional(cluster, targetCount, generatorFn) {
  const start = transItems.length;
  for (const spec of generatorFn()) {
    if (transItems.length - start >= targetCount) break;
    addTransactional({ cluster, ...spec });
  }
  if (transItems.length - start !== targetCount) {
    throw new Error(`Cluster ${cluster} expected ${targetCount} transactional, got ${transItems.length - start}`);
  }
}

function buildClusterInformational(cluster, targetCount, specs) {
  if (specs.length !== targetCount) {
    throw new Error(`Cluster ${cluster} expected ${targetCount} informational, got ${specs.length}`);
  }
  const clusterTrans = transItems.filter((t) => t.cluster === cluster);
  specs.forEach((spec, idx) => {
    const targetSlug = clusterTrans[idx % clusterTrans.length].slug;
    addInformational({ cluster, targetTransactionalSlug: targetSlug, ...spec });
  });
}

// 1. round-tablecloths (280 T / 18 I)
buildClusterTransactional("round-tablecloths", 280, function* () {
  const diameters = ["36-inch", "42-inch", "48-inch", "54-inch", "60-inch", "66-inch", "72-inch"];
  const clothSizes = ["70-inch", "90-inch", "108-inch", "120-inch", "132-inch"];
  const fabrics = ["spun polyester", "linen-blend", "satin", "velvet", "cotton-duck", "stain-resistant polyester", "wrinkle-free polyester", "stretch spandex"];
  const events = ["wedding reception", "catering banquet", "family dinner", "outdoor patio party"];
  for (const d of diameters) {
    for (const c of clothSizes) {
      for (const f of fabrics) {
        for (const e of events) {
          const kw = `best ${c} ${f} tablecloth for ${d} round ${e} table`;
          yield {
            primaryKeyword: kw,
            title: `Best ${c} ${f.replace(/\b\w/g, (m) => m.toUpperCase())} Tablecloths for ${d} Round ${e.replace(/\b\w/g, (m) => m.toUpperCase())} Tables`,
            searchIntentSummary: `Buying comparison of ${c} ${f} cloths sized for ${d} round ${e} setups`,
            amazonProductFocus: `${c.replace("-", " ")} ${f} round tablecloth`,
            visualBrief: `A ${d} round ${e} table dressed in a ${c} ${f} tablecloth showing realistic hem drop`,
          };
        }
      }
    }
  }
});

buildClusterInformational("round-tablecloths", 18, [
  { primaryKeyword: "what size tablecloth for 60 inch round table 30 inch height", title: "What Size Tablecloth for a 60-Inch Round Table at 30-Inch Height?", searchIntentSummary: "Exact drop math for 60-inch round dining tables", amazonProductFocus: "120 inch round polyester tablecloth" },
  { primaryKeyword: "what size tablecloth for 48 inch round table floor length", title: "What Size Tablecloth for a 48-Inch Round Table (Floor Length)?", searchIntentSummary: "Floor-length sizing for 48-inch round tables", amazonProductFocus: "108 inch round tablecloth" },
  { primaryKeyword: "what size tablecloth for 72 inch round banquet table", title: "What Size Tablecloth for a 72-Inch Round Banquet Table?", searchIntentSummary: "Sizing 120-inch vs 132-inch cloths on 72-inch rounds", amazonProductFocus: "132 inch round banquet tablecloth" },
  { primaryKeyword: "how table height changes round tablecloth drop length", title: "How Table Height Changes Round Tablecloth Drop Length (30 vs 36 vs 42 Inch)", searchIntentSummary: "Height impact on round tablecloth clearance", amazonProductFocus: "120 inch round event tablecloth" },
  { primaryKeyword: "90 inch vs 108 inch vs 120 inch round tablecloth drop chart", title: "90-Inch vs 108-Inch vs 120-Inch Round Tablecloth Drop Chart", searchIntentSummary: "Side-by-side drop comparison across standard round sizes", amazonProductFocus: "108 inch round tablecloth bulk" },
  { primaryKeyword: "how many guests fit at a 60 inch vs 72 inch round table", title: "How Many Guests Fit at a 60-Inch vs 72-Inch Round Table?", searchIntentSummary: "Seating capacity and linen budget per guest", amazonProductFocus: "60 inch round tablecloth 10 pack" },
  { primaryKeyword: "how to measure a round folding table for a floor length drape", title: "How to Measure a Round Folding Table for a Floor-Length Drape", searchIntentSummary: "Step-by-step measuring guide including edge bevel", amazonProductFocus: "120 inch round wedding tablecloth" },
  { primaryKeyword: "36 inch round bistro table linen sizing guide", title: "36-Inch Round Bistro Table Linen Sizing Guide by Height", searchIntentSummary: "Bistro table drop guide for 30, 36, and 42 inch heights", amazonProductFocus: "96 inch round bistro tablecloth" },
  { primaryKeyword: "42 inch round kitchen table casual overhang formula", title: "42-Inch Round Kitchen Table Casual Overhang Formula", searchIntentSummary: "Everyday family dining drop math for 42-inch rounds", amazonProductFocus: "70 inch round stain resistant tablecloth" },
  { primaryKeyword: "54 inch round dining table tablecloth sizing for 6 guests", title: "54-Inch Round Dining Table Tablecloth Sizing for 6 Guests", searchIntentSummary: "Lap vs half drop math on 54-inch round tables", amazonProductFocus: "90 inch round linen tablecloth" },
  { primaryKeyword: "how to calculate puddle drop on a 60 inch sweetheart round", title: "How to Calculate Puddle Drop on a 60-Inch Sweetheart Round", searchIntentSummary: "Puddle drape allowance (+3 to +6 inches) on rounds", amazonProductFocus: "132 inch round chiffon or polyester tablecloth" },
  { primaryKeyword: "how many spare round tablecloths to order for a 150 guest wedding", title: "How Many Spare Round Tablecloths to Order for a 150-Guest Wedding", searchIntentSummary: "Spill buffer and backup unit calculation for weddings", amazonProductFocus: "120 inch round white tablecloth 12 pack" },
  { primaryKeyword: "30 inch vs 36 inch table height clearance for seated guests", title: "30-Inch vs 36-Inch Table Height Clearance for Seated Guests", searchIntentSummary: "Knee and chair clearance with floor-length linens", amazonProductFocus: "108 inch round polyester tablecloth" },
  { primaryKeyword: "how to center and steam a 132 inch round tablecloth", title: "How to Center and Steam a 132-Inch Round Tablecloth Fast", searchIntentSummary: "Setup workflow for caterers dressing large round tables", amazonProductFocus: "garment steamer for wedding linens" },
  { primaryKeyword: "round tablecloth hem bias stretch vs straight weave explained", title: "Round Tablecloth Hem Bias Stretch vs Straight Weave Explained", searchIntentSummary: "Why round hems drop unevenly and how to level them", amazonProductFocus: "seamless 120 inch round tablecloth" },
  { primaryKeyword: "seamless vs seamed 132 inch round tablecloths explained", title: "Seamless vs Seamed 132-Inch Round Tablecloths Explained", searchIntentSummary: "Loom width limits and visual seam placement on 132-inch cloths", amazonProductFocus: "seamless 132 inch round tablecloth" },
  { primaryKeyword: "outdoor wind clearance rules for round event tablecloths", title: "Outdoor Wind Clearance Rules for Round Event Tablecloths", searchIntentSummary: "Choosing lap drop vs weighted floor drapes outdoors", amazonProductFocus: "round tablecloth weights outdoor" },
  { primaryKeyword: "round table overlay sizing over a 120 inch base cloth", title: "Round Table Overlay Sizing Over a 120-Inch Base Cloth", searchIntentSummary: "Layering 72x72 and 85x85 square overlays on round tables", amazonProductFocus: "72x72 square satin table overlay" },
]);

// 2. rectangular-tablecloths (280 T / 18 I)
buildClusterTransactional("rectangular-tablecloths", 280, function* () {
  const tables = ["4ft folding", "6ft banquet", "8ft banquet", "5ft dining", "10ft catering"];
  const sizes = ["60x102", "60x120", "60x126", "90x132", "90x156", "52x70", "fitted-6ft", "fitted-8ft"];
  const fabrics = ["spun polyester", "stretch spandex", "linen-cotton", "satin", "heavyweight vinyl", "box-pleated polyester", "wrinkle-free polyester"];
  for (const t of tables) {
    for (const s of sizes) {
      for (const f of fabrics) {
        const kw = `best ${s} ${f} tablecloth for ${t} table`;
        yield {
          primaryKeyword: kw,
          title: `Best ${s.toUpperCase()} ${f.replace(/\b\w/g, (m) => m.toUpperCase())} Tablecloths for ${t.replace(/\b\w/g, (m) => m.toUpperCase())} Tables`,
          searchIntentSummary: `Commercial review of ${s} ${f} covers for ${t} tables`,
          amazonProductFocus: `${s.replace("x", " x ")} ${f} rectangular tablecloth`,
          visualBrief: `A ${t} rectangular table covered with a ${s} ${f} tablecloth in an event hall`,
        };
      }
    }
  }
});

buildClusterInformational("rectangular-tablecloths", 18, [
  { primaryKeyword: "what size tablecloth for 6ft rectangular banquet table", title: "What Size Tablecloth for a 6ft Rectangular Banquet Table?", searchIntentSummary: "60x126 vs 90x132 sizing for 6ft banquet tables", amazonProductFocus: "90x132 rectangular tablecloth" },
  { primaryKeyword: "what size tablecloth for 8ft rectangular table floor length", title: "What Size Tablecloth for an 8ft Rectangular Table (Floor Length)?", searchIntentSummary: "Why 8ft tables need 90x156 for 30-inch floor drop", amazonProductFocus: "90x156 rectangular tablecloth" },
  { primaryKeyword: "4ft folding table tablecloth size for 30 vs 36 inch height", title: "4ft Folding Table Tablecloth Size for 30 vs 36-Inch Height", searchIntentSummary: "How bed risers change 4ft table linen sizing", amazonProductFocus: "fitted 4ft tablecloth" },
  { primaryKeyword: "60x102 vs 60x126 vs 90x132 rectangular tablecloth chart", title: "60x102 vs 60x126 vs 90x132 Rectangular Tablecloth Chart", searchIntentSummary: "Complete rectangular drop comparison chart", amazonProductFocus: "60x126 rectangular polyester tablecloth" },
  { primaryKeyword: "how to size tablecloths for rectangular tables on bed risers", title: "How to Size Tablecloths for Rectangular Tables on Bed Risers (36-42 Inch)", searchIntentSummary: "Calculating extra drop when catering tables sit on risers", amazonProductFocus: "14ft pleated table skirt" },
  { primaryKeyword: "fitted vs draped rectangular tablecloths for catering buffets", title: "Fitted vs Draped Rectangular Tablecloths for Catering Buffets", searchIntentSummary: "Pros and cons of fitted covers vs open-back drapes", amazonProductFocus: "fitted 6ft banquet tablecloth" },
  { primaryKeyword: "open back vs 4 sided rectangular table covers for trade shows", title: "Open-Back vs 4-Sided Rectangular Table Covers for Staff Storage", searchIntentSummary: "Choosing open-back covers for under-table box storage", amazonProductFocus: "open back 6ft fitted table cover" },
  { primaryKeyword: "how to measure a rectangular farm table with thick apron", title: "How to Measure a Rectangular Farm Table with a Thick Apron", searchIntentSummary: "Accounting for wood table aprons and rounded corners", amazonProductFocus: "60x120 linen rectangular tablecloth" },
  { primaryKeyword: "corner drop math on rectangular tables explained", title: "Corner Drop Math on Rectangular Tables Explained (Avoid Floor Drag)", searchIntentSummary: "Why rectangular corners hang longer than side hems", amazonProductFocus: "60x102 rectangular tablecloth" },
  { primaryKeyword: "how many 8ft tables fit 100 wedding guests and linen count", title: "How Many 8ft Tables Fit 100 Wedding Guests (Plus Linen Count)", searchIntentSummary: "Seating layout and rectangular linen quantity math", amazonProductFocus: "90x156 rectangular tablecloth bulk" },
  { primaryKeyword: "how to attach pleated table skirting to folding banquet tables", title: "How to Attach Pleated Table Skirting to Folding Banquet Tables", searchIntentSummary: "Measuring table edge thickness for skirt clips", amazonProductFocus: "banquet table skirt clips" },
  { primaryKeyword: "60x120 vs 60x126 tablecloth difference on 6ft and 8ft tables", title: "60x120 vs 60x126 Tablecloth: Which Fits 6ft and 8ft Tables Better?", searchIntentSummary: "6-inch length difference impact on end drops", amazonProductFocus: "60x120 rectangular tablecloth" },
  { primaryKeyword: "how to fold rectangular tablecloths to prevent center creases", title: "How to Fold Rectangular Tablecloths to Prevent Center Creases", searchIntentSummary: "Rolling vs tri-fold storage for catering teams", amazonProductFocus: "tablecloth hanger organizer" },
  { primaryKeyword: "serpentine and L shaped buffet table linen sizing guide", title: "Serpentine and L-Shaped Buffet Table Linen Sizing Guide", searchIntentSummary: "Overlapping cloths on multi-table buffet stations", amazonProductFocus: "90x156 black rectangular tablecloth" },
  { primaryKeyword: "king banquet table linen sizing for 48 inch wide rectangulars", title: "King Banquet Table Linen Sizing for 48-Inch Wide Rectangulars", searchIntentSummary: "Extra-wide 108x156 sizing for 48-inch king tables", amazonProductFocus: "108x156 rectangular tablecloth" },
  { primaryKeyword: "90x132 vs 90x156 tablecloth for 6ft and 8ft banquet tables", title: "90x132 vs 90x156 Tablecloth for 6ft vs 8ft Banquet Tables", searchIntentSummary: "Side and end drop comparison on standard banquet tables", amazonProductFocus: "90x132 white rectangular tablecloth" },
  { primaryKeyword: "classroom and conference 18 inch narrow table linen sizing", title: "Classroom and Conference 18-Inch Narrow Table Linen Sizing", searchIntentSummary: "Sizing 18x72 and 18x96 narrow seminar tables", amazonProductFocus: "fitted 18x72 seminar table cover" },
  { primaryKeyword: "how to budget rectangular table linens for a 200 guest reception", title: "How to Budget Rectangular Table Linens for a 200-Guest Reception", searchIntentSummary: "Full cost breakdown for 25 banquet tables + spares", amazonProductFocus: "bulk 90x156 rectangular tablecloths" },
]);

// 3. fabric-material-guides (200 T / 14 I)
buildClusterTransactional("fabric-material-guides", 200, function* () {
  const materials = ["spun polyester", "180gsm polyester", "220gsm heavyweight polyester", "french linen", "linen-cotton blend", "charmeuse satin", "crushed velvet", "sequin mesh", "pvc-backed vinyl", "jacquard damask"];
  const colors = ["ivory", "crisp white", "jet black", "sage green", "champagne", "navy blue", "terracotta", "dusty rose", "burgundy", "emerald"];
  const uses = ["wedding reception", "commercial catering"];
  for (const m of materials) {
    for (const c of colors) {
      for (const u of uses) {
        const kw = `best ${c} ${m} tablecloth for ${u}`;
        yield {
          primaryKeyword: kw,
          title: `Best ${c.replace(/\b\w/g, (x) => x.toUpperCase())} ${m.replace(/\b\w/g, (x) => x.toUpperCase())} Tablecloths for ${u.replace(/\b\w/g, (x) => x.toUpperCase())}`,
          searchIntentSummary: `Material GSM, stain resistance, and colorfastness review for ${c} ${m}`,
          amazonProductFocus: `${c} ${m} tablecloth`,
          visualBrief: `Close-up and full-table editorial view of a ${c} ${m} tablecloth styled for a ${u}`,
        };
      }
    }
  }
});

buildClusterInformational("fabric-material-guides", 14, [
  { primaryKeyword: "spun polyester vs standard polyester tablecloths GSM guide", title: "Spun Polyester vs Standard Polyester Tablecloths: GSM Weight Guide", searchIntentSummary: "Thread feel, opacity, and wash cycle life by GSM", amazonProductFocus: "spun polyester tablecloth 220gsm" },
  { primaryKeyword: "polyester vs linen tablecloth cost wrinkle and stain comparison", title: "Polyester vs Linen Tablecloth: Cost, Wrinkle & Stain Comparison", searchIntentSummary: "Technical comparison of synthetic vs natural flax", amazonProductFocus: "linen cotton blend tablecloth" },
  { primaryKeyword: "how to get red wine and grease stains out of white tablecloths", title: "How to Get Red Wine and Grease Stains Out of White Tablecloths", searchIntentSummary: "Catering laundry protocol for white event linens", amazonProductFocus: "oxygen bleach stain remover for linens" },
  { primaryKeyword: "satin vs velvet vs matte polyester drape behavior on tall tables", title: "Satin vs Velvet vs Matte Polyester Drape Behavior on Tall Tables", searchIntentSummary: "How fabric stiffness and slip affect 36 and 42 inch drops", amazonProductFocus: "velvet wedding tablecloth" },
  { primaryKeyword: "what GSM weight prevents folding table legs from showing through", title: "What GSM Weight Prevents Folding Table Legs from Showing Through?", searchIntentSummary: "Opacity threshold (180+ GSM) for white and ivory cloths", amazonProductFocus: "heavyweight 220gsm white tablecloth" },
  { primaryKeyword: "how much do 100 percent cotton tablecloths shrink after washing", title: "How Much Do 100% Cotton Tablecloths Shrink After Washing?", searchIntentSummary: "Shrinkage allowance (5-8%) when sizing cotton linens", amazonProductFocus: "prewashed cotton tablecloth" },
  { primaryKeyword: "sequin tablecloth snagging prevention and underlayer guide", title: "Sequin Tablecloth Snagging Prevention and Underlayer Guide", searchIntentSummary: "Using polyester base cloths under sheer sequin overlays", amazonProductFocus: "gold sequin tablecloth" },
  { primaryKeyword: "vinyl flannel backed vs fabric tablecloths for family outdoor parties", title: "Vinyl Flannel-Backed vs Fabric Tablecloths for Family Outdoor Parties", searchIntentSummary: "Wipe-clean convenience vs formal drape outdoors", amazonProductFocus: "flannel backed vinyl tablecloth" },
  { primaryKeyword: "jacquard damask vs plain weave polyester for formal galas", title: "Jacquard Damask vs Plain Weave Polyester for Formal Galas", searchIntentSummary: "Woven pattern durability and lighting reflection", amazonProductFocus: "ivory damask tablecloth" },
  { primaryKeyword: "waterproof coated polyester vs waxed linen for buffet lines", title: "Waterproof Coated Polyester vs Waxed Linen for Buffet Lines", searchIntentSummary: "Liquid beading performance on high-spill food stations", amazonProductFocus: "waterproof spillproof fabric tablecloth" },
  { primaryKeyword: "fire retardant NFPA 701 tablecloth rules for convention halls", title: "Fire-Retardant NFPA 701 Tablecloth Rules for Convention Halls", searchIntentSummary: "Venue compliance for commercial caterers and expos", amazonProductFocus: "flame retardant fitted table cover" },
  { primaryKeyword: "how to steam wrinkles out of polyester and satin tablecloths fast", title: "How to Steam Wrinkles Out of Polyester and Satin Tablecloths Fast", searchIntentSummary: "Temperature settings to avoid scorching synthetic fibers", amazonProductFocus: "commercial fabric steamer" },
  { primaryKeyword: "ivory vs white vs champagne tablecloths under warm venue lighting", title: "Ivory vs White vs Champagne Tablecloths Under Warm Venue Lighting", searchIntentSummary: "Color temperature shifts in photography and receptions", amazonProductFocus: "champagne satin tablecloth" },
  { primaryKeyword: "how many wash cycles commercial event tablecloths last", title: "How Many Wash Cycles Commercial Event Tablecloths Last", searchIntentSummary: "ROI lifespan math for caterers and rental startups", amazonProductFocus: "commercial grade banquet tablecloths" },
]);

// 4. table-runners (190 T / 12 I)
buildClusterTransactional("table-runners", 190, function* () {
  const materials = ["cheesecloth gauze", "charmeuse satin", "jute burlap", "velvet", "chiffon", "lace", "sequin", "linen", "faux eucalyptus", "macrame"];
  const lengths = ["108-inch", "120-inch", "144-inch", "72-inch"];
  const colors = ["terracotta", "sage green", "ivory", "dusty blue", "gold", "burgundy"];
  for (const m of materials) {
    for (const l of lengths) {
      for (const c of colors) {
        const kw = `best ${c} ${l} ${m} table runner for wedding`;
        yield {
          primaryKeyword: kw,
          title: `Best ${c.replace(/\b\w/g, (x) => x.toUpperCase())} ${l} ${m.replace(/\b\w/g, (x) => x.toUpperCase())} Table Runners`,
          searchIntentSummary: `Review of ${l} ${c} ${m} runners for banquet and round tables`,
          amazonProductFocus: `${c} ${l} ${m} table runner`,
          visualBrief: `A ${l} ${c} ${m} table runner draped down a styled event table with natural overhang`,
        };
      }
    }
  }
});

buildClusterInformational("table-runners", 12, [
  { primaryKeyword: "what length table runner for 6ft vs 8ft rectangular table", title: "What Length Table Runner for a 6ft vs 8ft Rectangular Table?", searchIntentSummary: "Overhang math for 108, 120, and 144-inch runners", amazonProductFocus: "120 inch cheesecloth table runner" },
  { primaryKeyword: "how to style a table runner on a 60 inch round table", title: "How to Style a Table Runner on a 60-Inch Round Table", searchIntentSummary: "Single vs crossed runner placement on round tables", amazonProductFocus: "108 inch satin table runner" },
  { primaryKeyword: "cheesecloth vs chiffon table runner width and pooling guide", title: "Cheesecloth vs Chiffon Table Runner: Width & Pooling Guide", searchIntentSummary: "Comparing crinkled gauze drape vs sheer chiffon", amazonProductFocus: "sage green cheesecloth runner 10 pack" },
  { primaryKeyword: "standard table runner width for 30 inch vs 42 inch wide tables", title: "Standard Table Runner Width for 30-Inch vs 42-Inch Wide Tables", searchIntentSummary: "12-inch vs 14-inch vs 20-inch runner proportions", amazonProductFocus: "14x108 linen table runner" },
  { primaryKeyword: "how to keep lightweight runners from blowing away outdoors", title: "How to Keep Lightweight Runners from Blowing Away Outdoors", searchIntentSummary: "Hidden floral weights, tape, and centerpiece anchoring", amazonProductFocus: "clear tablecloth weights" },
  { primaryKeyword: "how to wash and re-crinkle cheesecloth gauze table runners", title: "How to Wash and Re-Crinkle Cheesecloth Gauze Table Runners", searchIntentSummary: "Care steps to preserve pleated gauze texture", amazonProductFocus: "gauze cheesecloth table runner" },
  { primaryKeyword: "table runner overhang rules when using a floor length base cloth", title: "Table Runner Overhang Rules When Using a Floor-Length Base Cloth", searchIntentSummary: "Matching runner drop to 6-12 inch or floor-length tiers", amazonProductFocus: "144 inch velvet table runner" },
  { primaryKeyword: "burlap vs faux burlap polyester runners for rustic weddings", title: "Burlap vs Faux-Burlap Polyester Runners for Rustic Weddings", searchIntentSummary: "Odor, shedding, and launderability comparison", amazonProductFocus: "faux burlap table runner" },
  { primaryKeyword: "how many runners needed for U shaped and imperial banquet layouts", title: "How Many Runners Needed for U-Shaped and Imperial Banquet Layouts", searchIntentSummary: "Counting continuous runner lengths for long farm tables", amazonProductFocus: "extra long 16ft table runner" },
  { primaryKeyword: "layering two runners vs one wide runner on wood farm tables", title: "Layering Two Runners vs One Wide Runner on Wood Farm Tables", searchIntentSummary: "Bare wood dining table styling proportions", amazonProductFocus: "wide 20 inch gauze table runner" },
  { primaryKeyword: "velvet vs satin table runner care and iron temperature guide", title: "Velvet vs Satin Table Runner Care and Iron Temperature Guide", searchIntentSummary: "Avoiding crush marks and shine spots on runners", amazonProductFocus: "dusty rose velvet table runner" },
  { primaryKeyword: "table runner vs centerpiece garland cost per table comparison", title: "Table Runner vs Centerpiece Garland Cost Per Table Comparison", searchIntentSummary: "Budget planning for wedding florals vs fabric runners", amazonProductFocus: "bulk wedding table runners" },
]);

// 5. cloth-napkins (180 T / 12 I)
buildClusterTransactional("cloth-napkins", 180, function* () {
  const sizes = ["17x17-inch", "20x20-inch"];
  const materials = ["spun polyester", "linen-cotton", "100-percent cotton", "satin", "cheesecloth", "hemstitched linen"];
  const packs = ["12-pack", "24-pack", "50-pack", "100-pack", "200-pack"];
  const colors = ["white", "ivory", "sage green", "black", "terracotta"];
  for (const s of sizes) {
    for (const m of materials) {
      for (const p of packs) {
        for (const c of colors) {
          const kw = `best ${c} ${s} ${m} cloth napkins ${p}`;
          yield {
            primaryKeyword: kw,
            title: `Best ${c.replace(/\b\w/g, (x) => x.toUpperCase())} ${s} ${m.replace(/\b\w/g, (x) => x.toUpperCase())} Cloth Napkins (${p})`,
            searchIntentSummary: `Bulk review of ${p} ${c} ${s} ${m} napkins for events`,
            amazonProductFocus: `${c} ${s.replace("-", " ")} ${m} cloth napkins ${p.replace("-", " ")}`,
            visualBrief: `Stacked and folded ${p} ${c} ${s} ${m} cloth napkins on a formal dinner plate setting`,
          };
        }
      }
    }
  }
});

buildClusterInformational("cloth-napkins", 12, [
  { primaryKeyword: "17x17 vs 20x20 cloth napkins which size for formal dinners", title: "17x17 vs 20x20 Cloth Napkins: Which Size for Formal Dinners?", searchIntentSummary: "Fold complexity and lap coverage differences", amazonProductFocus: "20x20 white polyester cloth napkins 100 pack" },
  { primaryKeyword: "how many cloth napkins needed for 100 150 and 200 guests", title: "How Many Cloth Napkins Needed for 100, 150, and 200 Guests?", searchIntentSummary: "Spare allowance for cocktail hour and dinner service", amazonProductFocus: "bulk cloth napkins 100 pack" },
  { primaryKeyword: "polyester vs cotton cloth napkins stain release and fold hold", title: "Polyester vs Cotton Cloth Napkins: Stain Release & Fold Hold", searchIntentSummary: "Why caterers prefer spun polyester for crisp folds", amazonProductFocus: "spun polyester dinner napkins" },
  { primaryKeyword: "napkin ring diameter sizing for thick linen vs thin satin", title: "Napkin Ring Diameter Sizing for Thick Linen vs Thin Satin", searchIntentSummary: "Preventing slipping or bunching inside napkin rings", amazonProductFocus: "gold metal napkin rings 50 pack" },
  { primaryKeyword: "5 fast wedding napkin folds that hold without starch", title: "5 Fast Wedding Napkin Folds That Hold Without Starch", searchIntentSummary: "Pocket fold, waterfall drape, and knot fold guide", amazonProductFocus: "20x20 linen blend napkins" },
  { primaryKeyword: "buying vs renting cloth napkins cost breakeven analysis", title: "Buying vs Renting Cloth Napkins: Cost Breakeven Analysis", searchIntentSummary: "Comparing $0.90 purchase vs $1.25 rental fee", amazonProductFocus: "ivory cloth napkins 50 pack" },
  { primaryKeyword: "how to remove lipstick and makeup stains from event napkins", title: "How to Remove Lipstick and Makeup Stains from Event Napkins", searchIntentSummary: "Pre-treatment protocol for catering dishrooms", amazonProductFocus: "laundry enzyme stain remover" },
  { primaryKeyword: "cheesecloth napkin sizing and fraying prevention tips", title: "Cheesecloth Napkin Sizing and Fraying Prevention Tips", searchIntentSummary: "Serget-edge vs raw-edge gauze napkin care", amazonProductFocus: "cheesecloth cloth napkins 24 pack" },
  { primaryKeyword: "matching napkin color to tablecloth ivory vs contrasting tones", title: "Matching Napkin Color to Tablecloth: Ivory vs Contrasting Tones", searchIntentSummary: "Visual balance rules for wedding tablescapes", amazonProductFocus: "sage green cloth napkins 50 pack" },
  { primaryKeyword: "cocktail napkins vs dinner napkins dimensions and GSM guide", title: "Cocktail Napkins vs Dinner Napkins: Dimensions & GSM Guide", searchIntentSummary: "10x10 beverage vs 17x17 luncheon vs 20x20 dinner", amazonProductFocus: "cloth cocktail napkins bulk" },
  { primaryKeyword: "how to transport 200 pre folded napkins without crushing", title: "How to Transport 200 Pre-Folded Napkins Without Crushing", searchIntentSummary: "Crate packing workflow for off-site caterers", amazonProductFocus: "folding catering storage bins" },
  { primaryKeyword: "mitered corner vs serged edge cloth napkins durability", title: "Mitered Corner vs Serged Edge Cloth Napkins Durability", searchIntentSummary: "Hem construction comparison for repeated laundering", amazonProductFocus: "mitered hem white dinner napkins" },
]);

// 6. tablecloth-clips-weights (140 T / 10 I)
buildClusterTransactional("tablecloth-clips-weights", 140, function* () {
  const types = ["stainless steel tablecloth clips", "clear plastic tablecloth clips", "magnetic tablecloth weights", "stone pendant tablecloth weights", "heavy-duty folding table clips", "fitted felt table pad", "non-slip rug and linen grip pad"];
  const thicknesses = ["1.5-inch thick tables", "2-inch thick folding tables", "2.5-inch extra-thick wood tables", "thin 0.75-inch metal tables", "standard picnic tables"];
  const packs = ["12-pack", "24-pack", "48-pack", "100-pack"];
  for (const t of types) {
    for (const th of thicknesses) {
      for (const p of packs) {
        const kw = `best ${t} for ${th} ${p}`;
        yield {
          primaryKeyword: kw,
          title: `Best ${t.replace(/\b\w/g, (x) => x.toUpperCase())} for ${th.replace(/\b\w/g, (x) => x.toUpperCase())} (${p})`,
          searchIntentSummary: `Grip strength and jaw opening review for ${t} on ${th}`,
          amazonProductFocus: `${t} ${p.replace("-", " ")}`,
          visualBrief: `Close-up photo of ${p} ${t} securing a crisp event tablecloth onto a ${th.replace(/-/g, " ")}`,
        };
      }
    }
  }
});

buildClusterInformational("tablecloth-clips-weights", 10, [
  { primaryKeyword: "how to measure table edge thickness before buying tablecloth clips", title: "How to Measure Table Edge Thickness Before Buying Tablecloth Clips", searchIntentSummary: "Avoiding snapped plastic clips on 1.75-2 inch folding tables", amazonProductFocus: "stainless steel tablecloth clips 2 inch" },
  { primaryKeyword: "tablecloth clips vs magnetic weights for windy outdoor weddings", title: "Tablecloth Clips vs Magnetic Weights for Windy Outdoor Weddings", searchIntentSummary: "Which hardware holds better in 15+ mph gusts", amazonProductFocus: "heavy tablecloth weights outdoor" },
  { primaryKeyword: "how many tablecloth clips needed per 6ft and 8ft rectangular table", title: "How Many Tablecloth Clips Needed per 6ft and 8ft Rectangular Table?", searchIntentSummary: "Clip spacing math (4 vs 6 vs 8 clips per table)", amazonProductFocus: "clear tablecloth clips 24 pack" },
  { primaryKeyword: "do tablecloth clips work on floor length drapes", title: "Do Tablecloth Clips Work on Floor-Length Drapes?", searchIntentSummary: "Using hidden under-lip Velcro and weights instead of visible clips", amazonProductFocus: "heavy duty tablecloth weights" },
  { primaryKeyword: "how felt table pads protect wood tables and improve linen drape", title: "How Felt Table Pads Protect Wood Tables and Improve Linen Drape", searchIntentSummary: "Heat, spill, and noise dampening benefits of vinyl-felt pads", amazonProductFocus: "heavy duty felt table pad" },
  { primaryKeyword: "attaching table skirts to 2 inch thick plastic folding tables", title: "Attaching Table Skirts to 2-Inch Thick Plastic Folding Tables", searchIntentSummary: "Adjustable hook-and-loop skirt clip sizing", amazonProductFocus: "adjustable table skirt clips" },
  { primaryKeyword: "rustproof stainless steel vs polycarbonate clips for coastal events", title: "Rustproof Stainless Steel vs Polycarbonate Clips for Coastal Events", searchIntentSummary: "Salt-air corrosion and UV brittleness comparison", amazonProductFocus: "304 stainless steel tablecloth clips" },
  { primaryKeyword: "how to stop satin tablecloths from sliding off plastic tables", title: "How to Stop Satin Tablecloths from Sliding Off Plastic Tables", searchIntentSummary: "Using thin non-slip liner mesh beneath slippery satin", amazonProductFocus: "non slip table pad liner" },
  { primaryKeyword: "windproof linen setup checklist for backyard tent receptions", title: "Windproof Linen Setup Checklist for Backyard Tent Receptions", searchIntentSummary: "Combining weights, clips, and shorter drops outdoors", amazonProductFocus: "outdoor tablecloth weights set" },
  { primaryKeyword: "removing clip indentations from polyester and linen tablecloths", title: "Removing Clip Indentations from Polyester and Linen Tablecloths", searchIntentSummary: "Post-event steaming and storage tips for clipped cloths", amazonProductFocus: "tablecloth clips for thick tables" },
]);

// 7. cocktail-specialty-linens (130 T / 8 I)
buildClusterTransactional("cocktail-specialty-linens", 130, function* () {
  const tables = ["30-inch highboy cocktail", "32-inch cocktail", "36-inch cocktail", "sweetheart table", "cake table", "dj facade table"];
  const styles = ["spandex stretch cover", "120-inch tied round drape", "132-inch puddle drape", "ruffled tulle skirt", "velvet fitted cover", "sequin cocktail cover"];
  const colors = ["black", "white", "ivory", "navy", "gold"];
  for (const tb of tables) {
    for (const st of styles) {
      for (const col of colors) {
        const kw = `best ${col} ${st} for ${tb} table`;
        yield {
          primaryKeyword: kw,
          title: `Best ${col.replace(/\b\w/g, (x) => x.toUpperCase())} ${st.replace(/\b\w/g, (x) => x.toUpperCase())} for ${tb.replace(/\b\w/g, (x) => x.toUpperCase())} Tables`,
          searchIntentSummary: `Fit and tension review of ${col} ${st} on ${tb} tables`,
          amazonProductFocus: `${col} ${st} ${tb.replace("-", " ")}`,
          visualBrief: `A tall ${tb.replace(/-/g, " ")} table styled with a ${col} ${st} at a cocktail reception`,
        };
      }
    }
  }
});

buildClusterInformational("cocktail-specialty-linens", 8, [
  { primaryKeyword: "42 inch tall cocktail table 120 vs 132 inch round tablecloth", title: "42-Inch Tall Cocktail Table: 120-Inch vs 132-Inch Round Tablecloth", searchIntentSummary: "Why 42-inch highboys need 120-132 inch cloths for sash ties", amazonProductFocus: "120 inch round cocktail tablecloth with sash" },
  { primaryKeyword: "spandex cocktail table covers vs tied round drapes", title: "Spandex Cocktail Table Covers vs Tied Round Drapes", searchIntentSummary: "Wind resistance, foot pocket wear, and formal look comparison", amazonProductFocus: "spandex cocktail table cover 32x42" },
  { primaryKeyword: "how to tie a satin sash on a highboy cocktail table", title: "How to Tie a Satin Sash on a Highboy Cocktail Table (Height Check)", searchIntentSummary: "Calculating fabric cinch height loss (~4-6 inches) when tying", amazonProductFocus: "satin chair sashes for cocktail tables" },
  { primaryKeyword: "sweetheart table linen sizing for 36 inch and 48 inch half rounds", title: "Sweetheart Table Linen Sizing for 36-Inch and 48-Inch Half Rounds", searchIntentSummary: "Dressing bride-and-groom tables cleanly without excess bulk", amazonProductFocus: "90x90 square sweetheart tablecloth" },
  { primaryKeyword: "cake table tablecloth sizing for 30 inch and 36 inch rounds", title: "Cake Table Tablecloth Sizing for 30-Inch and 36-Inch Rounds", searchIntentSummary: "Choosing stable floor-length drapes for heavy tiered cakes", amazonProductFocus: "90 inch round ivory tablecloth" },
  { primaryKeyword: "cocktail table base styles 4 prong vs pedestal spandex fit", title: "Cocktail Table Base Styles: 4-Prong vs Pedestal Spandex Fit", searchIntentSummary: "Ensuring spandex foot pockets match your table base", amazonProductFocus: "30x42 spandex cocktail cover" },
  { primaryKeyword: "how to dress a 6ft portable bar or beverage station with linens", title: "How to Dress a 6ft Portable Bar or Beverage Station with Linens", searchIntentSummary: "Two-tier riser linen coverage for mobile bars", amazonProductFocus: "fitted 6ft black spandex table cover" },
  { primaryKeyword: "washable spandex foot pocket reinforcement and care guide", title: "Washable Spandex Foot-Pocket Reinforcement and Care Guide", searchIntentSummary: "Extending life of stretch highboy covers on concrete patios", amazonProductFocus: "heavy duty spandex cocktail covers 4 pack" },
]);

// 8. bulk-catering-comparisons (100 T / 8 I)
buildClusterTransactional("bulk-catering-comparisons", 100, function* () {
  const counts = ["50-guest", "75-guest", "100-guest", "150-guest", "200-guest"];
  const formats = ["round wedding linen bundle", "rectangular banquet linen kit", "cocktail and buffet linen pack", "backyard graduation linen set", "holiday family dinner linen bundle"];
  const tiers = ["budget spun polyester", "luxury linen-blend", "classic satin-accent", "washable stain-proof"];
  for (const c of counts) {
    for (const f of formats) {
      for (const t of tiers) {
        const kw = `best ${t} ${f} for ${c} event`;
        yield {
          primaryKeyword: kw,
          title: `Best ${t.replace(/\b\w/g, (x) => x.toUpperCase())} ${f.replace(/\b\w/g, (x) => x.toUpperCase())} for ${c} Events`,
          searchIntentSummary: `Complete unit count and bundle cost comparison for ${c} ${f}`,
          amazonProductFocus: `bulk wedding tablecloths napkins ${c.replace("-", " ")}`,
          visualBrief: `A full ${c} ${f} banquet room showing coordinated ${t} tablecloths and napkins`,
        };
      }
    }
  }
});

buildClusterInformational("bulk-catering-comparisons", 8, [
  { primaryKeyword: "buying vs renting wedding tablecloths total cost breakdown", title: "Buying vs Renting Wedding Tablecloths: Total Cost Breakdown", searchIntentSummary: "Comparing online bulk purchase vs local rental + damage fees", amazonProductFocus: "bulk 120 inch round tablecloths 10 pack" },
  { primaryKeyword: "complete linen checklist for a 100 guest seated wedding reception", title: "Complete Linen Checklist for a 100-Guest Seated Wedding Reception", searchIntentSummary: "Exact counts for guest tables, cocktail, cake, gift, and buffet", amazonProductFocus: "wedding linen bundle 100 guests" },
  { primaryKeyword: "catering linen inventory math how many spares per 20 tables", title: "Catering Linen Inventory Math: How Many Spares per 20 Tables?", searchIntentSummary: "Industry 8-10% backup buffer for spills and tears", amazonProductFocus: "commercial catering tablecloth pack" },
  { primaryKeyword: "round vs rectangular tables which costs less to dress in linen", title: "Round vs Rectangular Tables: Which Costs Less to Dress in Linen?", searchIntentSummary: "Per-guest linen cost comparison of 60-inch rounds vs 8ft tables", amazonProductFocus: "90x156 rectangular tablecloth 10 pack" },
  { primaryKeyword: "how to resell used wedding tablecloths after your event", title: "How to Resell Used Wedding Tablecloths After Your Event", searchIntentSummary: "Recovering 40-60% of bulk linen purchase cost", amazonProductFocus: "120 inch round polyester tablecloth bulk" },
  { primaryKeyword: "drop ship vs local linen rental timeline for event planners", title: "Drop-Ship vs Local Linen Rental Timeline for Event Planners", searchIntentSummary: "Lead times for delivery, steaming, and post-event laundering", amazonProductFocus: "wrinkle free polyester tablecloths bulk" },
  { primaryKeyword: "per guest linen budget guide casual family vs black tie gala", title: "Per-Guest Linen Budget Guide: Casual Family vs Black-Tie Gala", searchIntentSummary: "Benchmarking $3 to $14 per guest linen spend", amazonProductFocus: "cloth napkins and tablecloths bulk" },
  { primaryKeyword: "how to store and label 50 plus event tablecloths by size", title: "How to Store and Label 50+ Event Tablecloths by Size", searchIntentSummary: "Color-coded tag and hanger organization for caterers", amazonProductFocus: "heavy duty garment rack for tablecloths" },
]);

const allItems = [...transItems, ...infoItems];
const lines = allItems.map((item) => JSON.stringify(item));
fs.writeFileSync(OUT_PATH, `[\n${lines.join(",\n")}\n]\n`, "utf8");

console.log(`Generated ${OUT_PATH}: ${transItems.length} transactional + ${infoItems.length} informational = ${allItems.length} total.`);
