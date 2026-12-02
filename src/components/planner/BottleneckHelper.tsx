import { CheckCircle2, Wrench } from "lucide-react";
import { buildBottleneckFixes } from "@/lib/planner";
import type { PlanResult } from "@/lib/planner";
import { Card } from "@/components/ui/card";

interface Props {
  plan: PlanResult;
  dailyCapacity: number;
}

const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });

/** Independent what-if suggestions; these never mutate the main production plan. */
export function BottleneckHelper({ plan, dailyCapacity }: Props) {
  const fixes = buildBottleneckFixes(plan, dailyCapacity);

  return (
    <Card className="overflow-hidden shadow-soft">
      <div className="p-5 pb-4">
        <h3 className="flex items-center gap-2 text-lg font-semibold">
          <Wrench className="size-5 text-chart-1" />
          Fix the bottleneck
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Two separate what-ifs per month, calculated from your current inputs.
        </p>
      </div>

      {fixes.length === 0 ? (
        <p className="mx-5 mb-5 flex items-center gap-2 rounded-lg bg-success/10 p-3 text-sm text-success">
          <CheckCircle2 className="size-4 shrink-0" /> No bottleneck to fix at the current settings.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <caption className="sr-only">
              Extra capacity and earlier-month pre-build needed to close each bottleneck
            </caption>
            <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3">
                  Month
                </th>
                <th scope="col" className="px-3 py-3 text-right">
                  Gap to close
                </th>
                <th scope="col" className="px-3 py-3">
                  Option A · extra daily capacity
                </th>
                <th scope="col" className="px-5 py-3">
                  Option B · pre-build earlier
                </th>
              </tr>
            </thead>
            <tbody>
              {fixes.map((fix) => (
                <tr key={fix.month} className="border-t border-border align-top">
                  <th scope="row" className="px-5 py-3 text-left font-medium">
                    {fix.month}
                  </th>
                  <td className="px-3 py-3 text-right font-mono text-destructive">
                    {fmt(fix.shortfall)} units
                  </td>
                  <td className="px-3 py-3">
                    {fix.extraDailyCapacity === null || fix.requiredDailyCapacity === null ? (
                      <span className="text-muted-foreground">
                        Not possible with 0 working days.
                      </span>
                    ) : (
                      <>
                        <span className="font-mono font-medium">
                          +{fmt(fix.extraDailyCapacity)} units/day
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          to {fmt(fix.requiredDailyCapacity)} units/day total
                        </span>
                      </>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span className="font-mono font-medium">
                      Need {fmt(fix.prebuildRequired)} units
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {fix.prebuildClosesGap
                        ? `${fmt(fix.earlierSpare)} units of earlier spare capacity available.`
                        : fix.earlierSpare > 0
                          ? `Only ${fmt(fix.earlierSpare)} units earlier spare; ${fmt(fix.remainingAfterPrebuild)} units remain.`
                          : "No spare capacity in earlier months."}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
        Pre-build uses positive gaps in earlier months. Each row is independent, does not reserve
        shared spare capacity, and does not change the main plan or add inventory carry-over.
      </p>
    </Card>
  );
}
