import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle } from "lucide-react";
import { CRITERIA, WEIGHT_PRESETS, clampRating, type Criterion, type ScoreResult, type Supplier, type Weights } from "@/lib/planner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { UpdatesLabel } from "@/components/motion/UpdatesLabel";
import { SupplierRanking, type RankingFlip } from "@/components/planner/SupplierRanking";

const COLORS: Record<Criterion, string> = {
  cost: "var(--chart-1)",
  quality: "var(--chart-2)",
  leadTime: "var(--chart-3)",
  sustainability: "var(--chart-5)",
};

interface Props {
  suppliers: Supplier[];
  weights: Weights;
  scores: ScoreResult[];
  onRating: (id: string, c: Criterion, v: number) => void;
  onWeight: (c: Criterion, v: number) => void;
  onPreset: (weights: Weights) => void;
  rankingFlip: RankingFlip | null;
}

export function SourcingPanel({ suppliers, weights, scores, onRating, onWeight, onPreset, rankingFlip }: Props) {
  const reduced = useReducedMotion();
  const total = CRITERIA.reduce((a, c) => a + Math.max(0, weights[c.key]), 0);
  const chartData = scores.map((s) => ({
    name: s.name.replace(" (fictional)", ""),
    ...Object.fromEntries(CRITERIA.map((c) => [c.label, Number(s.contributions[c.key].toFixed(1))])),
  }));

  return (
    <div className="grid gap-6 animate-fade-up">
      <Card className="p-5 shadow-soft">
        <div className="mb-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold">Criteria weights</h3>
            <p className="text-sm text-muted-foreground">Try a preset or enter any non-negative numbers; they are normalized to 100%.</p>
            <p className="mt-1 font-mono text-xs text-muted-foreground">Raw total: {total}</p>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Weight presets">
            {WEIGHT_PRESETS.map((preset) => {
              const active = CRITERIA.every((c) => weights[c.key] === preset.weights[c.key]);
              return (
                <Button key={preset.id} type="button" size="sm" variant={active ? "default" : "outline"} aria-pressed={active} onClick={() => onPreset({ ...preset.weights })} className="shrink-0">
                  {preset.label}
                </Button>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {CRITERIA.map((c) => (
            <label key={c.key} className="grid gap-1.5 text-sm">
              <span className="flex justify-between font-medium">
                {c.label}
                <span className="font-mono text-muted-foreground">{total > 0 ? ((Math.max(0, weights[c.key]) / total) * 100).toFixed(0) : 0}%</span>
              </span>
              <input
                type="number"
                min={0}
                max={100}
                value={weights[c.key]}
                onChange={(e) => onWeight(c.key, Math.max(0, Number(e.target.value) || 0))}
                className="h-10 rounded-md border border-input bg-background px-3 font-mono focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>
          ))}
        </div>
        {total <= 0 && (
          <p role="alert" className="mt-3 flex items-center gap-2 text-sm text-destructive">
            <AlertTriangle className="size-4" /> All weights are zero — set at least one weight above 0 to compute scores.
          </p>
        )}
      </Card>

      <SupplierRanking scores={scores} flip={rankingFlip} />

      <Card className="overflow-hidden shadow-soft">
        <div className="p-5 pb-2">
          <h3 className="text-lg font-semibold">Supplier scorecard</h3>
          <p className="text-sm text-muted-foreground">
            Synthetic 1–5 ratings (5 = most favourable: lowest cost, fastest lead time). Edit any cell.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <caption className="sr-only">Editable synthetic supplier ratings and weighted scores</caption>
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3">Supplier</th>
                {CRITERIA.map((c) => <th key={c.key} scope="col" className="px-3 py-3 text-center">{c.label}</th>)}
                <th scope="col" className="px-5 py-3 text-right">Weighted score</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => {
                const sc = scores.find((x) => x.id === s.id)?.score ?? null;
                return (
                  <tr key={s.id} className="border-t border-border">
                    <th scope="row" className="px-5 py-3 text-left font-normal">
                      <div className="font-medium">{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.material} · {s.region}</div>
                    </th>
                    {CRITERIA.map((c) => (
                      <td key={c.key} className="px-3 py-3 text-center">
                        <input
                          type="number"
                          min={1}
                          max={5}
                          step={1}
                          aria-label={`${s.name} ${c.label} rating`}
                          value={s.ratings[c.key]}
                          onChange={(e) => onRating(s.id, c.key, clampRating(Number(e.target.value)))}
                          className="h-9 w-16 rounded-md border border-input bg-background text-center font-mono focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </td>
                    ))}
                    <td className="px-5 py-3 text-right">
                      <span className="font-mono text-base font-semibold">{sc === null ? "—" : sc.toFixed(1)}</span>
                      <span className="text-xs text-muted-foreground"> / 100</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
          Scores compare options under the chosen weights only. They are not a recommendation, and no supplier is labelled “best”.
        </p>
      </Card>

      <Card className="p-5 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold">Score composition</h3>
          <UpdatesLabel />
        </div>
        <p className="mb-4 text-sm text-muted-foreground">Each bar segment = normalized weight × (rating − 1) ÷ 4 × 100.</p>
        <div className="h-72" role="img" aria-label="Stacked bar chart of weighted score contributions per fictional supplier">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: 8, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} />
              <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              {CRITERIA.map((c) => <Bar key={c.key} dataKey={c.label} stackId="a" fill={COLORS[c.key]} isAnimationActive={!reduced} animationDuration={500} animationEasing="ease-out" />)}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
