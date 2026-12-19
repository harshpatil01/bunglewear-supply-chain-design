// Pure planning logic for the synthetic demo. All inputs are fictional.

export type Criterion = "cost" | "quality" | "leadTime" | "sustainability";
export const CRITERIA: { key: Criterion; label: string }[] = [
  { key: "cost", label: "Cost" },
  { key: "quality", label: "Quality" },
  { key: "leadTime", label: "Lead time" },
  { key: "sustainability", label: "Sustainability" },
];

export type Ratings = Record<Criterion, number>;
export type Weights = Record<Criterion, number>;
export interface Supplier {
  id: string;
  name: string;
  region: string;
  material: string;
  ratings: Ratings;
}

export interface MonthInput {
  month: string;
  baseDemand: number;
  workingDays: number;
  pattern: number; // fixed deviation in [-1, 1], scaled by volatility
}

export const DEFAULT_WEIGHTS: Weights = { cost: 30, quality: 30, leadTime: 20, sustainability: 20 };

export const WEIGHT_PRESETS: { id: string; label: string; weights: Weights }[] = [
  {
    id: "cost-first",
    label: "Cost-first",
    weights: { cost: 60, quality: 15, leadTime: 15, sustainability: 10 },
  },
  {
    id: "quality-first",
    label: "Quality-first",
    weights: { cost: 15, quality: 60, leadTime: 15, sustainability: 10 },
  },
  {
    id: "sustainability-first",
    label: "Sustainability-first",
    weights: { cost: 15, quality: 15, leadTime: 10, sustainability: 60 },
  },
];

export const DEFAULT_SUPPLIERS: Supplier[] = [
  {
    id: "s1",
    name: "Northwind Textiles (fictional)",
    region: "Region A",
    material: "Organic cotton jersey",
    ratings: { cost: 3, quality: 4, leadTime: 3, sustainability: 5 },
  },
  {
    id: "s2",
    name: "Harbor Loom Co. (fictional)",
    region: "Region B",
    material: "Cotton twill",
    ratings: { cost: 4, quality: 3, leadTime: 4, sustainability: 3 },
  },
  {
    id: "s3",
    name: "Meridian Fibres (fictional)",
    region: "Region C",
    material: "Recycled polyester",
    ratings: { cost: 5, quality: 3, leadTime: 2, sustainability: 4 },
  },
  {
    id: "s4",
    name: "Alder & Weft (fictional)",
    region: "Region A",
    material: "Linen blend",
    ratings: { cost: 2, quality: 5, leadTime: 4, sustainability: 4 },
  },
];

export const DEFAULT_MONTHS: MonthInput[] = [
  { month: "Jan", baseDemand: 8200, workingDays: 21, pattern: -0.6 },
  { month: "Feb", baseDemand: 8600, workingDays: 20, pattern: -0.2 },
  { month: "Mar", baseDemand: 9800, workingDays: 22, pattern: 0.4 },
  { month: "Apr", baseDemand: 10400, workingDays: 20, pattern: 0.7 },
  { month: "May", baseDemand: 10100, workingDays: 21, pattern: 0.3 },
  { month: "Jun", baseDemand: 9300, workingDays: 21, pattern: -0.4 },
  { month: "Jul", baseDemand: 8800, workingDays: 22, pattern: -0.8 },
  { month: "Aug", baseDemand: 9600, workingDays: 18, pattern: 0.5 },
  { month: "Sep", baseDemand: 11200, workingDays: 22, pattern: 0.9 },
  { month: "Oct", baseDemand: 11800, workingDays: 22, pattern: 0.6 },
  { month: "Nov", baseDemand: 12600, workingDays: 20, pattern: 1 },
  { month: "Dec", baseDemand: 10900, workingDays: 17, pattern: -0.3 },
];

export const DEFAULT_CAPACITY = 520;
export const DEFAULT_VOLATILITY = 15;

export const clampRating = (n: number) =>
  Number.isFinite(n) ? Math.min(5, Math.max(1, Math.round(n))) : 1;

export interface ScoreResult {
  id: string;
  name: string;
  score: number | null; // 0-100
  contributions: Ratings; // points per criterion, sum = score
}

/** Normalize weights so they sum to 1. Returns null when no positive weight exists. */
export function normalizeWeights(w: Weights): Weights | null {
  const vals = CRITERIA.map((c) => Math.max(0, Number.isFinite(w[c.key]) ? w[c.key] : 0));
  const total = vals.reduce((a, b) => a + b, 0);
  if (total <= 0) return null;
  const out = {} as Weights;
  CRITERIA.forEach((c, i) => (out[c.key] = (vals[i] ?? 0) / total));
  return out;
}

/** Score = sum(normalized weight × (rating − 1) / 4) × 100, so 1→0 and 5→100. */
export function scoreSuppliers(suppliers: Supplier[], weights: Weights): ScoreResult[] {
  const nw = normalizeWeights(weights);
  return suppliers.map((s) => {
    const contributions = { cost: 0, quality: 0, leadTime: 0, sustainability: 0 } as Ratings;
    if (!nw) return { id: s.id, name: s.name, score: null, contributions };
    let score = 0;
    for (const c of CRITERIA) {
      const pts = nw[c.key] * ((clampRating(s.ratings[c.key]) - 1) / 4) * 100;
      contributions[c.key] = pts;
      score += pts;
    }
    return { id: s.id, name: s.name, score, contributions };
  });
}

export interface RankedSupplier {
  id: string;
  name: string;
  score: number;
  rank: number;
}

/** Sort high-to-low and give equal scores the same competition rank. */
export function rankSuppliers(scores: ScoreResult[]): RankedSupplier[] {
  const sorted = scores
    .filter((s): s is ScoreResult & { score: number } => s.score !== null)
    .sort((a, b) => b.score - a.score);
  const ranked: RankedSupplier[] = [];
  sorted.forEach((s, i) => {
    const previous = ranked[i - 1];
    ranked.push({
      id: s.id,
      name: s.name,
      score: s.score,
      rank: previous && previous.score === s.score ? previous.rank : i + 1,
    });
  });
  return ranked;
}

export interface MonthPlan {
  month: string;
  demand: number;
  workingDays: number;
  dailyTarget: number | null; // null when working days = 0
  plannedOutput: number;
  gap: number; // planned − demand (positive surplus, negative shortfall)
  utilization: number | null; // demand / planned capacity
  bottleneck: boolean;
  noWorkingDays: boolean;
}

export interface PlanResult {
  valid: boolean;
  error?: string;
  months: MonthPlan[];
  totals: { demand: number; planned: number; gap: number; bottlenecks: number };
}

/** demand = base × (1 + volatility% × pattern); planned = capacity × working days. */
export function buildPlan(
  months: MonthInput[],
  dailyCapacity: number,
  volatilityPct: number,
): PlanResult {
  const v = Number.isFinite(volatilityPct) ? Math.min(50, Math.max(0, volatilityPct)) : 0;
  if (!Number.isFinite(dailyCapacity) || dailyCapacity <= 0) {
    return {
      valid: false,
      error: "Daily capacity must be a number greater than 0.",
      months: [],
      totals: { demand: 0, planned: 0, gap: 0, bottlenecks: 0 },
    };
  }
  const rows = months.map<MonthPlan>((m) => {
    const days = Number.isFinite(m.workingDays) ? Math.max(0, Math.floor(m.workingDays)) : 0;
    const demand = Math.max(0, Math.round(m.baseDemand * (1 + (v / 100) * m.pattern)));
    const plannedOutput = Math.round(dailyCapacity * days);
    const noWorkingDays = days === 0;
    const dailyTarget = noWorkingDays ? null : demand / days;
    return {
      month: m.month,
      demand,
      workingDays: days,
      dailyTarget,
      plannedOutput,
      gap: plannedOutput - demand,
      utilization: plannedOutput > 0 ? demand / plannedOutput : null,
      bottleneck: demand > 0 && (noWorkingDays || (dailyTarget ?? 0) > dailyCapacity),
      noWorkingDays,
    };
  });
  const totals = rows.reduce(
    (t, r) => ({
      demand: t.demand + r.demand,
      planned: t.planned + r.plannedOutput,
      gap: t.gap + r.gap,
      bottlenecks: t.bottlenecks + (r.bottleneck ? 1 : 0),
    }),
    { demand: 0, planned: 0, gap: 0, bottlenecks: 0 },
  );
  return { valid: true, months: rows, totals };
}

export interface BottleneckFix {
  month: string;
  shortfall: number;
  extraDailyCapacity: number | null;
  requiredDailyCapacity: number | null;
  prebuildRequired: number;
  earlierSpare: number;
  prebuildClosesGap: boolean;
  remainingAfterPrebuild: number;
}

/**
 * Independent fixes for each bottleneck. Extra capacity is rounded up to a whole unit/day.
 * Earlier spare is the sum of positive monthly gaps before that month; it is not allocated
 * between bottlenecks and never changes the main plan.
 */
export function buildBottleneckFixes(plan: PlanResult, dailyCapacity: number): BottleneckFix[] {
  if (!plan.valid) return [];
  return plan.months.flatMap((month, index) => {
    if (!month.bottleneck) return [];
    const shortfall = Math.max(0, month.demand - month.plannedOutput);
    const extraDailyCapacity =
      month.workingDays > 0 ? Math.ceil(shortfall / month.workingDays) : null;
    const earlierSpare = plan.months
      .slice(0, index)
      .reduce((sum, m) => sum + Math.max(0, m.gap), 0);
    return [
      {
        month: month.month,
        shortfall,
        extraDailyCapacity,
        requiredDailyCapacity:
          extraDailyCapacity === null ? null : dailyCapacity + extraDailyCapacity,
        prebuildRequired: shortfall,
        earlierSpare,
        prebuildClosesGap: earlierSpare >= shortfall,
        remainingAfterPrebuild: Math.max(0, shortfall - earlierSpare),
      },
    ];
  });
}

const esc = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(
  plan: PlanResult,
  scores: ScoreResult[],
  suppliers: Supplier[],
  weights: Weights,
  capacity: number,
  volatility: number,
): string {
  const lines: string[] = ["# SYNTHETIC DEMO DATA - learning prototype, not business results"];
  lines.push(`# Daily capacity,${capacity},Volatility %,${volatility}`);
  lines.push("");
  lines.push("Month,Demand,Working days,Daily target,Planned output,Surplus/shortfall,Bottleneck");
  for (const m of plan.months) {
    lines.push(
      [
        m.month,
        m.demand,
        m.workingDays,
        m.dailyTarget === null ? "n/a" : m.dailyTarget.toFixed(1),
        m.plannedOutput,
        m.gap,
        m.bottleneck ? "yes" : "no",
      ]
        .map(esc)
        .join(","),
    );
  }
  lines.push("");
  lines.push(`Weights,${CRITERIA.map((c) => `${c.label} ${weights[c.key]}`).join(" | ")}`);
  lines.push("Supplier,Material,Cost,Quality,Lead time,Sustainability,Weighted score (0-100)");
  suppliers.forEach((s) => {
    const sc = scores.find((x) => x.id === s.id)?.score;
    lines.push(
      [
        s.name,
        s.material,
        s.ratings.cost,
        s.ratings.quality,
        s.ratings.leadTime,
        s.ratings.sustainability,
        sc == null ? "n/a" : sc.toFixed(1),
      ]
        .map(esc)
        .join(","),
    );
  });
  return lines.join("\n");
}

export interface Requirements {
  quality: number;
  sustainability: number;
  unavailable: string;
}
export const openRequirements: Requirements = { quality: 1, sustainability: 1, unavailable: "" };
export const priorities = [
  { id: "balanced", label: "Balanced", weights: DEFAULT_WEIGHTS },
  ...WEIGHT_PRESETS,
];

/** Screen suppliers before ranking. Never promote a blocked supplier or break a tie by array order. */
export function shortlist(suppliers: Supplier[], weights: Weights, rules: Requirements) {
  const scored = scoreSuppliers(suppliers, weights);
  const rows = suppliers.map((supplier, index) => {
    const reasons: string[] = [];
    if (supplier.id === rules.unavailable) reasons.push("Unavailable");
    if (supplier.ratings.quality < rules.quality) reasons.push("Quality below " + rules.quality);
    if (supplier.ratings.sustainability < rules.sustainability)
      reasons.push("Sustainability below " + rules.sustainability);
    return { supplier, reasons, score: scored[index]! };
  });
  const eligible = rows.filter((r) => !r.reasons.length);
  const ranked = rankSuppliers(eligible.map((r) => r.score));
  const leaders = ranked.filter((r) => r.rank === 1);
  const backup = ranked.filter((r) => r.rank === ranked[leaders.length]?.rank);
  const list = rows
    .map((r) => ({ ...r, rank: ranked.find((s) => s.id === r.supplier.id)?.rank ?? null }))
    .sort((a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity));
  return { leaders, backup, list, eligible: eligible.length };
}

export function shortlistCsv(suppliers: Supplier[], weights: Weights, rules: Requirements) {
  const header = [
    "Synthetic supplier",
    "Material",
    "Min quality",
    "Min sustainability",
    "Status",
    "Eligible rank",
    "Score / 100",
    ...CRITERIA.map((c) => c.label + " weight"),
    ...CRITERIA.map((c) => c.label + " rating"),
  ];
  const rows = shortlist(suppliers, weights, rules).list.map(
    ({ supplier: s, reasons, rank, score }) => [
      s.name,
      s.material,
      rules.quality,
      rules.sustainability,
      reasons.join(" + ") || "Eligible",
      rank ?? "",
      score.score?.toFixed(2) ?? "",
      ...CRITERIA.map((c) => weights[c.key]),
      ...CRITERIA.map((c) => s.ratings[c.key]),
    ],
  );
  return [header, ...rows].map((row) => row.map(esc).join(",")).join("\r\n") + "\r\n";
}
