import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle } from "lucide-react";
import type { PlanResult } from "@/lib/planner";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { UpdatesLabel } from "@/components/motion/UpdatesLabel";
import { CapacityIndicator } from "@/components/planner/CapacityIndicator";
import { BottleneckHelper } from "@/components/planner/BottleneckHelper";

interface Props {
  plan: PlanResult;
  capacityInput: string;
  volatility: number;
  workingDays: number[];
  onCapacity: (v: string) => void;
  onVolatility: (v: number) => void;
  onWorkingDays: (i: number, v: number) => void;
}

const fmt = (n: number) => n.toLocaleString("en-US");

export function ProductionPanel({ plan, capacityInput, volatility, workingDays, onCapacity, onVolatility, onWorkingDays }: Props) {
  const reduced = useReducedMotion();
  return (
    <div className="grid gap-6 animate-fade-up">
      <Card className="grid gap-6 p-5 shadow-soft md:grid-cols-2">
        <div className="grid gap-2">
          <label htmlFor="capacity" className="text-sm font-medium">Available daily capacity (units/day)</label>
          <input
            id="capacity"
            type="number"
            min={1}
            inputMode="numeric"
            value={capacityInput}
            onChange={(e) => onCapacity(e.target.value)}
            aria-invalid={!plan.valid}
            aria-describedby="capacity-help"
            className="h-10 rounded-md border border-input bg-background px-3 font-mono focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
          />
          <p id="capacity-help" className={plan.valid ? "text-xs text-muted-foreground" : "flex items-center gap-1.5 text-xs text-destructive"} role={plan.valid ? undefined : "alert"}>
            {plan.valid ? "Same capacity assumed on every working day." : <><AlertTriangle className="size-3.5" />{plan.error}</>}
          </p>
        </div>
        <div className="grid gap-3">
          <div className="flex justify-between text-sm font-medium">
            <span id="vol-label">Demand volatility</span>
            <span className="font-mono">±{volatility}%</span>
          </div>
          <Slider aria-labelledby="vol-label" min={0} max={50} step={1} value={[volatility]} onValueChange={(v) => onVolatility(v[0] ?? 0)} />
          <p className="text-xs text-muted-foreground">Scales a fixed seasonal pattern around base demand (deterministic, not random).</p>
        </div>
      </Card>

      {plan.valid && (
        <>
          <Card className="p-5 shadow-soft">
            <CapacityIndicator plan={plan} />
          </Card>

          <BottleneckHelper plan={plan} dailyCapacity={Number(capacityInput)} />

          <Card className="p-5 shadow-soft">
            <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold">Demand vs. planned output</h3>
                <p className="text-sm text-muted-foreground">Synthetic 12-month horizon, units per month.</p>
              </div>
              <div className="flex flex-col items-start gap-1 sm:items-end">
                <UpdatesLabel />
                <p className="font-mono text-xs text-muted-foreground">{plan.totals.bottlenecks} bottleneck month(s)</p>
              </div>
            </div>
            <div className="h-80" role="img" aria-label="Chart comparing monthly synthetic demand with planned output">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={plan.months}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} width={56} />
                  <Tooltip contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="plannedOutput" name="Planned output" fill="var(--chart-1)" radius={[4, 4, 0, 0]} isAnimationActive={!reduced} animationDuration={600} animationEasing="ease-out" />
                  <Line dataKey="demand" name="Demand" stroke="var(--chart-2)" strokeWidth={3} dot={{ r: 3 }} isAnimationActive={!reduced} animationDuration={600} animationEasing="ease-out" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="overflow-hidden shadow-soft">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <caption className="p-5 pb-2 text-left">
                  <span className="block text-lg font-semibold">Monthly plan</span>
                  <span className="text-sm text-muted-foreground">Working days are editable. 0 days is allowed and flagged.</span>
                </caption>
                <thead className="bg-muted/60 text-right text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-5 py-3 text-left">Month</th>
                    <th scope="col" className="px-3 py-3">Demand</th>
                    <th scope="col" className="px-3 py-3">Working days</th>
                    <th scope="col" className="px-3 py-3">Daily target</th>
                    <th scope="col" className="px-3 py-3">Planned output</th>
                    <th scope="col" className="px-3 py-3">Surplus / shortfall</th>
                    <th scope="col" className="px-5 py-3 text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="font-mono">
                  {plan.months.map((m, i) => (
                    <tr key={m.month} className={`border-t border-border text-right transition-colors duration-500 ${m.bottleneck ? "bg-destructive/5" : ""}`}>
                      <th scope="row" className="px-5 py-2.5 text-left font-sans font-medium">{m.month}</th>
                      <td className="px-3 py-2.5">{fmt(m.demand)}</td>
                      <td className="px-3 py-2.5">
                        <input
                          type="number"
                          min={0}
                          max={31}
                          aria-label={`${m.month} working days`}
                          value={workingDays[i] ?? 0}
                          onChange={(e) => onWorkingDays(i, Math.min(31, Math.max(0, Math.floor(Number(e.target.value) || 0))))}
                          className="h-8 w-16 rounded-md border border-input bg-background text-center focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                        />
                      </td>
                      <td className="px-3 py-2.5">{m.dailyTarget === null ? "n/a" : m.dailyTarget.toFixed(0)}</td>
                      <td className="px-3 py-2.5">{fmt(m.plannedOutput)}</td>
                      <td className={`px-3 py-2.5 ${m.gap < 0 ? "text-destructive" : "text-success"}`}>{m.gap > 0 ? "+" : ""}{fmt(m.gap)}</td>
                      <td className="px-5 py-2.5 text-left font-sans text-xs">
                        {m.noWorkingDays ? (
                          <span className="rounded-full bg-warning/20 px-2 py-0.5 font-medium">No working days</span>
                        ) : m.bottleneck ? (
                          <span className="rounded-full bg-destructive/15 px-2 py-0.5 font-medium text-destructive">Bottleneck</span>
                        ) : (
                          <span className="rounded-full bg-success/15 px-2 py-0.5 font-medium text-success">Within capacity</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}

      <Card className="p-5 shadow-soft">
        <h3 className="mb-2 text-lg font-semibold">Assumptions</h3>
        <ul className="grid list-disc gap-1 pl-5 text-sm text-muted-foreground">
          <li>All demand, working days and capacity are synthetic numbers created for this demo.</li>
          <li>BungleWear’s sustainable solar-modular T-shirt is treated as one aggregate product; no module-level calculations, product mix, changeovers, overtime or inventory carry-over.</li>
          <li>Planned output = daily capacity × working days (the line runs at full capacity on every working day).</li>
          <li>A month is a bottleneck when its daily target exceeds daily capacity, or it has demand but 0 working days.</li>
        </ul>
      </Card>
    </div>
  );
}
