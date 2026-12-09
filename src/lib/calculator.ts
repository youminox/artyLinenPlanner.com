export type TableShape = "round" | "rectangular";
export type FabricTier = "polyester" | "linen-blend" | "satin" | "velvet" | "spandex";

export interface LinenCalcInput {
  shape: TableShape;
  diameterIn: number; // for round
  lengthIn: number; // for rectangular
  widthIn: number; // for rectangular
  tableHeightIn: number; // 30 standard, 36 counter, 42 cocktail
  dropMode: "lap" | "half" | "floor" | "puddle";
  tableCount: number;
  fabric: FabricTier;
  includeRunners: boolean;
  seatsPerTable: number;
  includeNapkins: boolean;
  includeClips: boolean;
}

export interface LinenCalcResult {
  desiredDropIn: number;
  recommendedSizeLabel: string;
  exactNeededWidthIn: number;
  exactNeededLengthIn: number;
  nearestStandardSize: string;
  clearanceNote: string;
  tableclothUnits: number;
  spareUnits: number;
  runnerUnits: number;
  napkinUnits: number;
  clipSets: number;
  clothUnitCost: number;
  estimatedTotalCost: number;
  costPerTable: number;
  amazonQuery: string;
}

const STANDARD_ROUND_SIZES = [70, 90, 108, 120, 132];
const STANDARD_RECT_SIZES: Array<{ w: number; l: number; label: string }> = [
  { w: 52, l: 70, label: '52" x 70" Rectangular' },
  { w: 60, l: 102, label: '60" x 102" Rectangular' },
  { w: 60, l: 120, label: '60" x 120" Rectangular' },
  { w: 60, l: 126, label: '60" x 126" Rectangular' },
  { w: 90, l: 132, label: '90" x 132" Rectangular' },
  { w: 90, l: 156, label: '90" x 156" Rectangular' },
];

const FABRIC_UNIT_COST: Record<FabricTier, number> = {
  polyester: 12.5,
  "linen-blend": 24.0,
  satin: 16.0,
  velvet: 29.0,
  spandex: 15.5,
};

export function calculateLinenPlan(input: LinenCalcInput): LinenCalcResult {
  const height = Math.max(24, Math.min(48, input.tableHeightIn));
  let desiredDropIn = 15;
  if (input.dropMode === "lap") desiredDropIn = 10;
  else if (input.dropMode === "half") desiredDropIn = Math.round(height / 2);
  else if (input.dropMode === "floor") desiredDropIn = height;
  else if (input.dropMode === "puddle") desiredDropIn = height + 3;

  const tables = Math.max(1, Math.min(500, Math.round(input.tableCount)));
  const spareUnits = tables >= 8 ? Math.max(1, Math.ceil(tables * 0.08)) : 1;
  const tableclothUnits = tables + spareUnits;

  const clothUnitCost = FABRIC_UNIT_COST[input.fabric];

  let exactNeededWidthIn = 0;
  let exactNeededLengthIn = 0;
  let recommendedSizeLabel = "";
  let nearestStandardSize = "";
  let actualDropIn = desiredDropIn;

  if (input.shape === "round") {
    const d = Math.max(24, Math.min(84, input.diameterIn));
    exactNeededWidthIn = d + 2 * desiredDropIn;
    exactNeededLengthIn = exactNeededWidthIn;
    const picked =
      STANDARD_ROUND_SIZES.find((s) => s >= exactNeededWidthIn) ??
      STANDARD_ROUND_SIZES[STANDARD_ROUND_SIZES.length - 1];
    actualDropIn = Number(((picked - d) / 2).toFixed(1));
    recommendedSizeLabel = `${picked}" Round`;
    nearestStandardSize = `${picked}" Round (${actualDropIn}" drop on ${d}" table)`;
  } else {
    const w = Math.max(24, Math.min(60, input.widthIn));
    const l = Math.max(36, Math.min(120, input.lengthIn));
    exactNeededWidthIn = w + 2 * desiredDropIn;
    exactNeededLengthIn = l + 2 * desiredDropIn;
    const picked =
      STANDARD_RECT_SIZES.find(
        (s) => s.w >= exactNeededWidthIn && s.l >= exactNeededLengthIn
      ) ?? STANDARD_RECT_SIZES[STANDARD_RECT_SIZES.length - 1];
    actualDropIn = Number(((picked.w - w) / 2).toFixed(1));
    recommendedSizeLabel = picked.label;
    nearestStandardSize = `${picked.label} (~${actualDropIn}" side drop)`;
  }

  const gapToFloor = Number((height - actualDropIn).toFixed(1));
  let clearanceNote = "";
  if (gapToFloor > 12) {
    clearanceNote = `Casual lap clearance: ${gapToFloor}" above the floor on a ${height}" tall table.`;
  } else if (gapToFloor >= 0.5) {
    clearanceNote = `Balanced ${actualDropIn}" drape: stops ${gapToFloor}" above the floor.`;
  } else if (gapToFloor >= -1) {
    clearanceNote = `Full floor-length fit on a ${height}" tall table (hides table legs cleanly).`;
  } else {
    clearanceNote = `Puddle drape: ${Math.abs(gapToFloor)}" extra fabric resting on the floor.`;
  }

  const runnerUnits = input.includeRunners ? tables : 0;
  const napkinUnits = input.includeNapkins ? tables * Math.max(2, input.seatsPerTable) : 0;
  const clipSets = input.includeClips ? Math.ceil((tables * 4) / 12) : 0;

  const runnerCost = runnerUnits * 7.5;
  const napkinCost = napkinUnits * 1.15;
  const clipCost = clipSets * 9.5;
  const estimatedTotalCost = Number(
    (tableclothUnits * clothUnitCost + runnerCost + napkinCost + clipCost).toFixed(2)
  );
  const costPerTable = Number((estimatedTotalCost / tables).toFixed(2));

  const fabricWord = input.fabric.replace("-", " ");
  const amazonQuery =
    input.shape === "round"
      ? `${recommendedSizeLabel.replace('"', " inch")} ${fabricWord} tablecloth bulk`
      : `${recommendedSizeLabel.replace(/"/g, " inch")} ${fabricWord} tablecloth`;

  return {
    desiredDropIn,
    recommendedSizeLabel,
    exactNeededWidthIn,
    exactNeededLengthIn,
    nearestStandardSize,
    clearanceNote,
    tableclothUnits,
    spareUnits,
    runnerUnits,
    napkinUnits,
    clipSets,
    clothUnitCost,
    estimatedTotalCost,
    costPerTable,
    amazonQuery,
  };
}
