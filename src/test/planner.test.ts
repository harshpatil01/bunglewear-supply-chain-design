import {
  DEFAULT_WEIGHTS,
  DEFAULT_SUPPLIERS,
  shortlist,
  shortlistCsv,
  openRequirements,
} from "@/lib/planner";
import { describe, expect, it } from "vitest";
import {
  buildBottleneckFixes,
  buildPlan,
  normalizeWeights,
  rankSuppliers,
  scoreSuppliers,
  WEIGHT_PRESETS,
  type Supplier,
  type Weights,
} from "@/lib/planner";

const sup = (r: [number, number, number, number]): Supplier => ({
  id: "x",
  name: "X",
  region: "",
  material: "",
  ratings: { cost: r[0], quality: r[1], leadTime: r[2], sustainability: r[3] },
});

describe("supplier scoring", () => {
  it("normalizes weights to sum 1", () => {
    const w = normalizeWeights({ cost: 2, quality: 2, leadTime: 1, sustainability: 0 })!;
    expect(w.cost).toBeCloseTo(0.4);
    expect(w.leadTime).toBeCloseTo(0.2);
  });
  it("maps all-5 ratings to 100 and all-1 to 0", () => {
    const w = { cost: 30, quality: 30, leadTime: 20, sustainability: 20 };
    expect(scoreSuppliers([sup([5, 5, 5, 5])], w)[0]!.score).toBeCloseTo(100);
    expect(scoreSuppliers([sup([1, 1, 1, 1])], w)[0]!.score).toBeCloseTo(0);
  });
  it("weights a single criterion fully", () => {
    expect(
      scoreSuppliers([sup([3, 1, 1, 1])], {
        cost: 1,
        quality: 0,
        leadTime: 0,
        sustainability: 0,
      })[0]!.score,
    ).toBeCloseTo(50);
  });
  it("returns null scores when all weights are zero", () => {
    expect(
      scoreSuppliers([sup([3, 3, 3, 3])], {
        cost: 0,
        quality: 0,
        leadTime: 0,
        sustainability: 0,
      })[0]!.score,
    ).toBeNull();
  });
  it("ranks equal scores equally and flips the leader when weights change", () => {
    const costFocused = { ...sup([5, 1, 1, 1]), id: "cost", name: "Cost focused" };
    const qualityFocused = { ...sup([1, 5, 1, 1]), id: "quality", name: "Quality focused" };
    const suppliers = [costFocused, qualityFocused];
    const costWeights: Weights = { cost: 1, quality: 0, leadTime: 0, sustainability: 0 };
    const qualityWeights: Weights = { cost: 0, quality: 1, leadTime: 0, sustainability: 0 };
    expect(rankSuppliers(scoreSuppliers(suppliers, costWeights))[0]!.id).toBe("cost");
    expect(rankSuppliers(scoreSuppliers(suppliers, qualityWeights))[0]!.id).toBe("quality");
    expect(
      rankSuppliers(
        scoreSuppliers(suppliers, { cost: 1, quality: 1, leadTime: 0, sustainability: 0 }),
      ).map((s) => s.rank),
    ).toEqual([1, 1]);
  });
  it("provides three complete presets with the requested emphasis", () => {
    expect(WEIGHT_PRESETS.map((p) => p.label)).toEqual([
      "Cost-first",
      "Quality-first",
      "Sustainability-first",
    ]);
    for (const preset of WEIGHT_PRESETS)
      expect(Object.values(preset.weights).reduce((a, b) => a + b, 0)).toBe(100);
  });
});

describe("production plan", () => {
  const months = [
    { month: "A", baseDemand: 1000, workingDays: 10, pattern: 1 },
    { month: "B", baseDemand: 500, workingDays: 0, pattern: 0 },
  ];
  it("applies volatility and computes daily target, output and gap", () => {
    const p = buildPlan(months, 100, 20);
    expect(p.months[0]!.demand).toBe(1200);
    expect(p.months[0]!.dailyTarget).toBe(120);
    expect(p.months[0]!.plannedOutput).toBe(1000);
    expect(p.months[0]!.gap).toBe(-200);
    expect(p.months[0]!.bottleneck).toBe(true);
  });
  it("guards zero working days", () => {
    const m = buildPlan(months, 100, 0).months[1]!;
    expect(m.dailyTarget).toBeNull();
    expect(m.bottleneck).toBe(true);
  });
  it("rejects invalid capacity", () => {
    expect(buildPlan(months, 0, 10).valid).toBe(false);
    expect(buildPlan(months, Number.NaN, 10).valid).toBe(false);
  });
});

describe("bottleneck fixes", () => {
  it("computes the exact whole-unit daily increase and usable earlier spare", () => {
    const plan = buildPlan(
      [
        { month: "Jan", baseDemand: 800, workingDays: 10, pattern: 0 },
        { month: "Feb", baseDemand: 1200, workingDays: 10, pattern: 0 },
      ],
      100,
      0,
    );
    const fixes = buildBottleneckFixes(plan, 100);
    expect(fixes).toHaveLength(1);
    expect(fixes[0]).toMatchObject({
      month: "Feb",
      shortfall: 200,
      extraDailyCapacity: 20,
      requiredDailyCapacity: 120,
      prebuildRequired: 200,
      earlierSpare: 200,
      prebuildClosesGap: true,
      remainingAfterPrebuild: 0,
    });
  });
  it("reports when earlier spare is insufficient", () => {
    const plan = buildPlan(
      [
        { month: "Jan", baseDemand: 900, workingDays: 10, pattern: 0 },
        { month: "Feb", baseDemand: 1300, workingDays: 10, pattern: 0 },
      ],
      100,
      0,
    );
    expect(buildBottleneckFixes(plan, 100)[0]).toMatchObject({
      earlierSpare: 100,
      prebuildClosesGap: false,
      remainingAfterPrebuild: 200,
    });
  });
  it("cannot fix a zero-working-day month with extra daily capacity", () => {
    const plan = buildPlan([{ month: "Jan", baseDemand: 500, workingDays: 0, pattern: 0 }], 100, 0);
    expect(buildBottleneckFixes(plan, 100)[0]).toMatchObject({
      shortfall: 500,
      extraDailyCapacity: null,
      requiredDailyCapacity: null,
    });
  });
});

describe("Supplier requirements", () => {
  const cost = WEIGHT_PRESETS[0]!.weights;
  const filter = { ...openRequirements, quality: 4 };
  it("keeps the balanced tie and selects the next distinct rank", () => {
    const r = shortlist(DEFAULT_SUPPLIERS, DEFAULT_WEIGHTS, openRequirements);
    expect(r.leaders.map((s) => s.id)).toEqual(["s1", "s4"]);
    expect(r.backup.map((s) => s.id)).toEqual(["s3"]);
  });
  it("screens out the cost leader before ranking", () => {
    expect(shortlist(DEFAULT_SUPPLIERS, cost, openRequirements).leaders[0]?.id).toBe("s3");
    const r = shortlist(DEFAULT_SUPPLIERS, cost, filter);
    expect(r.eligible).toBe(2);
    expect(r.leaders[0]?.id).toBe("s1");
    expect(r.backup[0]?.id).toBe("s4");
  });
  it("handles outages and no viable alternative", () => {
    const outage = { ...filter, unavailable: "s1" };
    const r = shortlist(DEFAULT_SUPPLIERS, cost, outage);
    expect(r.leaders[0]?.id).toBe("s4");
    expect(r.backup).toHaveLength(0);
    const none = shortlist(DEFAULT_SUPPLIERS, cost, { ...outage, sustainability: 5 });
    expect(none.eligible).toBe(0);
    expect(none.leaders).toEqual([]);
  });
  it("keeps eligible suppliers unranked with zero weights", () => {
    const r = shortlist(
      DEFAULT_SUPPLIERS,
      { cost: 0, quality: 0, leadTime: 0, sustainability: 0 },
      filter,
    );
    expect(r.eligible).toBe(2);
    expect(r.leaders).toHaveLength(0);
    expect(r.list.every((x) => x.rank === null)).toBe(true);
  });
  it("exports eligibility and thresholds for each fictional supplier", () => {
    const csv = shortlistCsv(DEFAULT_SUPPLIERS, cost, { ...filter, unavailable: "s1" });
    expect(csv.trim().split("\r\n")).toHaveLength(5);
    expect(csv).toContain("4,1,Unavailable,,");
    expect(csv).toContain("4,1,Quality below 4,,");
    expect(csv).toContain("4,1,Eligible,1,");
  });
});
