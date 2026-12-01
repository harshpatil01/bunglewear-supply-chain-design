import { describe, expect, it } from "vitest";
import { buildPlan, normalizeWeights, scoreSuppliers, type Supplier } from "@/lib/planner";

const sup = (r: [number, number, number, number]): Supplier => ({
  id: "x", name: "X", region: "", material: "",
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
    expect(scoreSuppliers([sup([3, 1, 1, 1])], { cost: 1, quality: 0, leadTime: 0, sustainability: 0 })[0]!.score).toBeCloseTo(50);
  });
  it("returns null scores when all weights are zero", () => {
    expect(scoreSuppliers([sup([3, 3, 3, 3])], { cost: 0, quality: 0, leadTime: 0, sustainability: 0 })[0]!.score).toBeNull();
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
