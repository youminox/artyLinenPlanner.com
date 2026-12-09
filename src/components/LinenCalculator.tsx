"use client";

import { useEffect, useMemo, useState } from "react";
import {
  calculateLinenPlan,
  type FabricTier,
  type LinenCalcInput,
  type TableShape,
} from "@/lib/calculator";
import {
  type AmazonStoreRegion,
  buildAmazonSearchUrl,
  detectAmazonRegion,
} from "@/lib/amazon";

const ROUND_PRESETS = [30, 36, 48, 60, 72];
const RECT_PRESETS = [
  { label: '4 ft (30" × 48")', w: 30, l: 48 },
  { label: '6 ft (30" × 72")', w: 30, l: 72 },
  { label: '8 ft (30" × 96")', w: 30, l: 96 },
];

export default function LinenCalculator() {
  const [region, setRegion] = useState<AmazonStoreRegion>("US");
  const [input, setInput] = useState<LinenCalcInput>({
    shape: "round",
    diameterIn: 60,
    lengthIn: 72,
    widthIn: 30,
    tableHeightIn: 30,
    dropMode: "floor",
    tableCount: 12,
    fabric: "polyester",
    includeRunners: true,
    seatsPerTable: 8,
    includeNapkins: true,
    includeClips: false,
  });

  useEffect(() => {
    setRegion(detectAmazonRegion());
  }, []);

  const result = useMemo(() => calculateLinenPlan(input), [input]);
  const amazonHref = buildAmazonSearchUrl(result.amazonQuery, region);

  const setShape = (shape: TableShape) => setInput((p) => ({ ...p, shape }));

  return (
    <div
      id="calculator"
      className="rounded-3xl border border-[#e7dfd3] bg-white p-6 shadow-xl sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#e7dfd3] pb-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#946a25]">
            Interactive Event Estimator
          </span>
          <h2 className="font-display text-2xl font-extrabold text-[#1a1815]">
            Tablecloth Size, Quantity &amp; Budget Calculator
          </h2>
        </div>
        <div className="flex rounded-full bg-[#f5efe6] p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setShape("round")}
            className={`rounded-full px-4 py-2 transition ${
              input.shape === "round" ? "bg-[#1f4d3a] text-white" : "text-[#5c554c]"
            }`}
          >
            Round Table
          </button>
          <button
            type="button"
            onClick={() => setShape("rectangular")}
            className={`rounded-full px-4 py-2 transition ${
              input.shape === "rectangular" ? "bg-[#1f4d3a] text-white" : "text-[#5c554c]"
            }`}
          >
            Rectangular Table
          </button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-5 lg:col-span-7">
          {input.shape === "round" ? (
            <div>
              <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#5c554c]">
                Round Table Diameter (inches)
              </label>
              <div className="flex flex-wrap gap-2">
                {ROUND_PRESETS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setInput((p) => ({ ...p, diameterIn: d }))}
                    className={`rounded-xl border px-3.5 py-2 text-sm font-semibold ${
                      input.diameterIn === d
                        ? "border-[#1f4d3a] bg-[#1f4d3a] text-white"
                        : "border-[#e7dfd3] bg-[#fcfaf7] text-[#1a1815]"
                    }`}
                  >
                    {d}&quot;
                  </button>
                ))}
                <input
                  type="number"
                  min={24}
                  max={84}
                  value={input.diameterIn}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, diameterIn: Number(e.target.value) || 60 }))
                  }
                  aria-label="Custom round diameter"
                  className="w-24 rounded-xl border border-[#e7dfd3] px-3 py-2 text-sm font-semibold"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#5c554c]">
                Rectangular Table Size
              </label>
              <div className="flex flex-wrap gap-2">
                {RECT_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setInput((p) => ({ ...p, widthIn: preset.w, lengthIn: preset.l }))
                    }
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold sm:text-sm ${
                      input.widthIn === preset.w && input.lengthIn === preset.l
                        ? "border-[#1f4d3a] bg-[#1f4d3a] text-white"
                        : "border-[#e7dfd3] bg-[#fcfaf7] text-[#1a1815]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-xs text-[#5c554c]">Width (in)</span>
                  <input
                    type="number"
                    min={24}
                    max={60}
                    value={input.widthIn}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, widthIn: Number(e.target.value) || 30 }))
                    }
                    className="mt-1 w-full rounded-xl border border-[#e7dfd3] px-3 py-2 text-sm font-semibold"
                  />
                </div>
                <div>
                  <span className="text-xs text-[#5c554c]">Length (in)</span>
                  <input
                    type="number"
                    min={36}
                    max={120}
                    value={input.lengthIn}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, lengthIn: Number(e.target.value) || 72 }))
                    }
                    className="mt-1 w-full rounded-xl border border-[#e7dfd3] px-3 py-2 text-sm font-semibold"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5c554c]">
                Table Height
              </label>
              <select
                value={input.tableHeightIn}
                onChange={(e) =>
                  setInput((p) => ({ ...p, tableHeightIn: Number(e.target.value) }))
                }
                className="w-full rounded-xl border border-[#e7dfd3] bg-[#fcfaf7] px-3 py-2.5 text-sm font-semibold"
              >
                <option value={30}>30&quot; Standard Dining</option>
                <option value={36}>36&quot; Counter / Buffet</option>
                <option value={42}>42&quot; Cocktail / Highboy</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5c554c]">
                Desired Drop Style
              </label>
              <select
                value={input.dropMode}
                onChange={(e) =>
                  setInput((p) => ({
                    ...p,
                    dropMode: e.target.value as LinenCalcInput["dropMode"],
                  }))
                }
                className="w-full rounded-xl border border-[#e7dfd3] bg-[#fcfaf7] px-3 py-2.5 text-sm font-semibold"
              >
                <option value="lap">Casual / Lap Drop (~10&quot;)</option>
                <option value="half">Half Drop (Mid-Leg)</option>
                <option value="floor">Floor-Length (Full Height)</option>
                <option value="puddle">Puddle Drape (+3&quot;)</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5c554c]">
                Number of Tables
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={input.tableCount}
                onChange={(e) =>
                  setInput((p) => ({ ...p, tableCount: Number(e.target.value) || 1 }))
                }
                className="w-full rounded-xl border border-[#e7dfd3] px-3 py-2.5 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5c554c]">
                Seats / Table
              </label>
              <input
                type="number"
                min={2}
                max={16}
                value={input.seatsPerTable}
                onChange={(e) =>
                  setInput((p) => ({ ...p, seatsPerTable: Number(e.target.value) || 8 }))
                }
                className="w-full rounded-xl border border-[#e7dfd3] px-3 py-2.5 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#5c554c]">
                Linen Material
              </label>
              <select
                value={input.fabric}
                onChange={(e) =>
                  setInput((p) => ({ ...p, fabric: e.target.value as FabricTier }))
                }
                className="w-full rounded-xl border border-[#e7dfd3] bg-[#fcfaf7] px-3 py-2.5 text-sm font-semibold"
              >
                <option value="polyester">Spun Polyester ($12.50)</option>
                <option value="satin">Satin ($16.00)</option>
                <option value="spandex">Stretch Spandex ($15.50)</option>
                <option value="linen-blend">Linen Blend ($24.00)</option>
                <option value="velvet">Event Velvet ($29.00)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 pt-1 text-sm">
            <label className="flex items-center gap-2 font-medium text-[#1a1815]">
              <input
                type="checkbox"
                checked={input.includeRunners}
                onChange={(e) =>
                  setInput((p) => ({ ...p, includeRunners: e.target.checked }))
                }
                className="h-4 w-4 accent-[#1f4d3a]"
              />
              Add Table Runners
            </label>
            <label className="flex items-center gap-2 font-medium text-[#1a1815]">
              <input
                type="checkbox"
                checked={input.includeNapkins}
                onChange={(e) =>
                  setInput((p) => ({ ...p, includeNapkins: e.target.checked }))
                }
                className="h-4 w-4 accent-[#1f4d3a]"
              />
              Add Cloth Napkins
            </label>
            <label className="flex items-center gap-2 font-medium text-[#1a1815]">
              <input
                type="checkbox"
                checked={input.includeClips}
                onChange={(e) =>
                  setInput((p) => ({ ...p, includeClips: e.target.checked }))
                }
                className="h-4 w-4 accent-[#1f4d3a]"
              />
              Add Outdoor Clips
            </label>
          </div>
        </div>

        {/* Live Output */}
        <div className="flex flex-col justify-between rounded-2xl bg-[#1a1815] p-6 text-white lg:col-span-5">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#c99a49]">
                Recommended Cloth Size
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold text-white">
                {result.recommendedSizeLabel}
              </p>
              <p className="mt-1 text-xs text-[#b8afa2]">{result.nearestStandardSize}</p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs leading-relaxed text-[#e7dfd3]">
              {result.clearanceNote}
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-xs text-[#b8afa2]">Tablecloths to Buy</p>
                <p className="font-display text-xl font-bold text-white">
                  {result.tableclothUnits} units
                </p>
                <p className="text-[11px] text-[#c99a49]">
                  Includes {result.spareUnits} spare(s)
                </p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-xs text-[#b8afa2]">Estimated Budget</p>
                <p className="font-display text-xl font-bold text-white">
                  ${result.estimatedTotalCost.toLocaleString()}
                </p>
                <p className="text-[11px] text-[#b8afa2]">
                  ~${result.costPerTable.toFixed(2)} / table
                </p>
              </div>
            </div>

            {(result.runnerUnits > 0 || result.napkinUnits > 0 || result.clipSets > 0) && (
              <ul className="space-y-1 text-xs text-[#b8afa2]">
                {result.runnerUnits > 0 && (
                  <li>• Table Runners: {result.runnerUnits} pcs</li>
                )}
                {result.napkinUnits > 0 && (
                  <li>• Cloth Napkins: {result.napkinUnits} pcs</li>
                )}
                {result.clipSets > 0 && (
                  <li>• Tablecloth Clip Packs (12-pk): {result.clipSets} packs</li>
                )}
              </ul>
            )}
          </div>

          <div className="mt-6">
            <a
              href={amazonHref}
              target="_blank"
              rel="sponsored nofollow noopener noreferrer"
              data-magnetic
              className="btn btn-gold w-full text-sm"
            >
              Shop {result.recommendedSizeLabel} on Amazon ({region})
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
