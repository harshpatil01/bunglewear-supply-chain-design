import { BookOpen, CircleDot, CircleDashed, CircleCheck } from "lucide-react";
import { Card } from "@/components/ui/card";

type Status = "modelled" | "partly" | "context";

const STATUS: Record<Status, { label: string; cls: string; Icon: typeof CircleCheck }> = {
  modelled: { label: "Modelled in demo", cls: "bg-primary text-primary-foreground", Icon: CircleCheck },
  partly: { label: "Partly modelled", cls: "bg-accent text-accent-foreground", Icon: CircleDot },
  context: { label: "Context only", cls: "border border-border bg-muted text-muted-foreground", Icon: CircleDashed },
};

// Coursework themes only — no names, figures, terms or claims from the original deck.
const TOPICS: { topic: string; status: Status; demo: string }[] = [
  { topic: "Modular T-shirt product concept", status: "context", demo: "Demo uses a generic fictional apparel brand and one aggregate product." },
  { topic: "Sourcing criteria & supplier comparison", status: "modelled", demo: "Sourcing tab: four fictional suppliers, 1–5 ratings, adjustable weights." },
  { topic: "Negotiation topics", status: "context", demo: "Not modelled; no commercial terms are shown." },
  { topic: "Component cost structure", status: "context", demo: "Cost appears only as a 1–5 rating; no prices or cost breakdown." },
  { topic: "Incoterms & inbound responsibilities", status: "context", demo: "Described in the Inbound stage of the process flow; no terms modelled." },
  { topic: "Demand-led purchasing", status: "partly", demo: "Synthetic 12-month demand drives the plan; purchasing quantities are not derived." },
  { topic: "Production planning & automation", status: "partly", demo: "Capacity, working days, shortfalls and bottlenecks are modelled; automation is not." },
  { topic: "Quality checks", status: "context", demo: "A stage in the process-flow explainer; no inspection data." },
  { topic: "Transport & warehousing", status: "context", demo: "Inbound and warehouse stages in the explainer; no logistics model." },
  { topic: "DELMIA Apriso process concept", status: "context", demo: "Referenced as a concept only; no software is connected or simulated." },
  { topic: "KPI & technology integration", status: "partly", demo: "Synthetic KPI cards and charts; no system integration." },
];

export function CourseworkScope() {
  return (
    <section aria-labelledby="scope" className="grid gap-4">
      <div className="max-w-3xl">
        <h2 id="scope" className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><BookOpen className="size-6 text-chart-1" />Coursework scope</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Topics covered by the collaborative SRH Hamburg coursework (2024–2025), and how much of each this independent 2026 demo models.
          The original plan was a university exercise; it was not implemented and its results are not verified here.
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <Card className="p-4 shadow-soft">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">1 · Coursework topics</p>
          <p className="mt-1 text-sm">{TOPICS.length} themes from the team project, listed below by name only — no slides, figures or terms reused.</p>
        </Card>
        <Card className="p-4 shadow-soft">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">2 · Modelled in this demo</p>
          <p className="mt-1 text-sm">Fictional supplier scorecards, adjustable weights, synthetic demand/capacity plan, bottlenecks, animated process flow.</p>
        </Card>
        <Card className="p-4 shadow-soft">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">3 · Context only</p>
          <p className="mt-1 text-sm">Conceptual topics shown as explanation, with no calculations behind them.</p>
        </Card>
      </div>

      <Card className="overflow-hidden p-0 shadow-soft">
        <ul className="divide-y divide-border">
          {TOPICS.map((t) => {
            const s = STATUS[t.status];
            return (
              <li key={t.topic} className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,16rem)_auto_minmax(0,1fr)] sm:items-center sm:gap-4">
                <p className="min-w-0 text-sm font-medium">{t.topic}</p>
                <span className={`inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.cls}`}>
                  <s.Icon className="size-3.5" />{s.label}
                </span>
                <p className="min-w-0 text-sm text-muted-foreground">{t.demo}</p>
              </li>
            );
          })}
        </ul>
      </Card>
    </section>
  );
}
