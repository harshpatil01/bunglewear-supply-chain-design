import { ArrowUpDown, ArrowUpRight } from "lucide-react";
import { rankSuppliers, type ScoreResult } from "@/lib/planner";
import { Card } from "@/components/ui/card";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";

export interface RankingFlip {
  previous: string[];
  current: string[];
}

interface Props {
  scores: ScoreResult[];
  flip: RankingFlip | null;
}

const shortName = (name: string) => name.replace(" (fictional)", "");
const leaders = (names: string[]) => names.map(shortName).join(" + ");

/** Ordinal ranking under the current inputs; tied scores deliberately share a rank. */
export function SupplierRanking({ scores, flip }: Props) {
  const ranked = rankSuppliers(scores);

  return (
    <Card className="p-5 shadow-soft">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="flex items-center gap-2 text-lg font-semibold">
            <ArrowUpDown className="size-5 text-chart-1" />
            All suppliers by score
          </h3>
          <p className="text-sm text-muted-foreground">
            This ranking includes suppliers excluded from the shortlist. Equal scores share a rank.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          A rank is a comparison, not a recommendation.
        </p>
      </div>

      <div aria-live="polite" aria-atomic="true">
        {flip && (
          <p
            key={`${flip.previous.join("-")}-${flip.current.join("-")}`}
            className="mb-4 flex items-start gap-2 rounded-lg border border-accent bg-accent/15 p-3 text-sm animate-fade-up"
          >
            <ArrowUpRight className="mt-0.5 size-4 shrink-0" />
            <span>
              <strong>Rank 1 changed with your weights:</strong> {leaders(flip.current)} now leads;
              previously {leaders(flip.previous)}.
            </span>
          </p>
        )}
      </div>

      {ranked.length === 0 ? (
        <p className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
          Set at least one weight above 0 to see the ranking.
        </p>
      ) : (
        <ol className="grid gap-2 sm:grid-cols-2">
          {ranked.map((supplier) => (
            <li
              key={supplier.id}
              className={`flex min-w-0 items-center gap-3 rounded-lg border p-3 transition-colors duration-300 ${supplier.rank === 1 ? "border-accent bg-accent/10" : "border-border bg-background"}`}
            >
              <span
                className={`grid size-9 shrink-0 place-items-center rounded-full font-mono text-sm font-semibold ${supplier.rank === 1 ? "bg-accent text-accent-foreground" : "bg-muted"}`}
                aria-label={`Rank ${supplier.rank}`}
              >
                {supplier.rank}
              </span>
              <span
                className="min-w-0 flex-1 truncate text-sm font-medium"
                title={shortName(supplier.name)}
              >
                {shortName(supplier.name)}
              </span>
              <span className="shrink-0 font-mono text-sm">
                <AnimatedNumber value={supplier.score} format={(n) => n.toFixed(1)} />
                <span className="text-xs text-muted-foreground"> / 100</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
