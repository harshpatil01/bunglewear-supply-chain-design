import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { PlanResult } from "@/lib/planner";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";

/** Annual demand ÷ planned output, plus bottleneck month flags. Values come straight from the plan. */
export function CapacityIndicator({ plan }: { plan: PlanResult }) {
  const util = plan.totals.planned > 0 ? (plan.totals.demand / plan.totals.planned) * 100 : 0;
  const over = util > 100;
  const flagged = plan.totals.bottlenecks > 0;
  const tone = over ? "bg-destructive" : flagged ? "bg-warning" : "bg-success";

  return (
    <div className="grid gap-3">
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium">Annual capacity utilization</p>
          <p className="text-xs text-muted-foreground">Demand ÷ planned output across 12 months</p>
        </div>
        <p className="shrink-0 font-mono text-2xl font-semibold" data-testid="util-value">
          <AnimatedNumber value={util} format={(n) => `${n.toFixed(0)}%`} />
        </p>
      </div>
      <div
        role="meter"
        aria-label="Annual capacity utilization"
        aria-valuemin={0}
        aria-valuemax={150}
        aria-valuenow={Math.round(util)}
        aria-valuetext={`${util.toFixed(0)}% of planned output`}
        className="relative h-3 overflow-hidden rounded-full bg-muted"
      >
        <div className={`h-full rounded-full ${tone} transition-[width,background-color] duration-500 ease-out`} style={{ width: `${Math.min(100, (util / 150) * 100)}%` }} />
        <div aria-hidden className="absolute inset-y-0 w-0.5 bg-foreground/60" style={{ left: `${(100 / 150) * 100}%` }} />
      </div>
      <div className="relative h-4 font-mono text-[11px] text-muted-foreground">
        <span className="absolute left-0">0%</span>
        <span className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${(100 / 150) * 100}%` }}>100% = full capacity</span>
        <span className="absolute right-0">150%</span>
      </div>
      <p className={`flex items-center gap-1.5 text-sm ${flagged ? "text-destructive" : "text-success"}`}>
        {flagged ? <AlertTriangle className="size-4 shrink-0" /> : <CheckCircle2 className="size-4 shrink-0" />}
        {flagged
          ? `${plan.totals.bottlenecks} bottleneck month(s): ${plan.months.filter((m) => m.bottleneck).map((m) => m.month).join(", ")}`
          : "No bottleneck months at this capacity"}
      </p>
    </div>
  );
}
