import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { BarChart3, Download, FileSpreadsheet, GitBranch, Info, LayoutDashboard, RotateCcw, Scale, Workflow } from "lucide-react";
import {
  DEFAULT_CAPACITY, DEFAULT_MONTHS, DEFAULT_SUPPLIERS, DEFAULT_VOLATILITY, DEFAULT_WEIGHTS,
  buildPlan, scoreSuppliers, toCsv, type Criterion, type Supplier, type Weights,
} from "@/lib/planner";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SourcingPanel } from "@/components/planner/SourcingPanel";
import { ProductionPanel } from "@/components/planner/ProductionPanel";
import { FlowPanel } from "@/components/planner/FlowPanel";
import { CourseworkScope } from "@/components/planner/CourseworkScope";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { UpdatesLabel } from "@/components/motion/UpdatesLabel";

const TABS = ["sourcing", "production", "flow"] as const;
type Tab = (typeof TABS)[number];

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } => {
    const t = search["tab"];
    return TABS.includes(t as Tab) ? { tab: t as Tab } : {};
  },
  head: () => ({
    meta: [
      { title: "Strategic Sourcing & Production Planner — Interactive Demo" },
      { name: "description", content: "Learning prototype with synthetic data: weighted supplier scorecards, 12-month demand vs. capacity planning and a process-flow explainer." },
      { property: "og:title", content: "Strategic Sourcing & Production Planner — Interactive Demo" },
      { property: "og:description", content: "Supplier scorecards, demand/capacity reasoning and dashboard communication, built on synthetic data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const cloneSuppliers = () => DEFAULT_SUPPLIERS.map((s) => ({ ...s, ratings: { ...s.ratings } }));

function Index() {
  const { tab = "sourcing" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [suppliers, setSuppliers] = useState<Supplier[]>(cloneSuppliers);
  const [weights, setWeights] = useState<Weights>({ ...DEFAULT_WEIGHTS });
  const [capacityInput, setCapacityInput] = useState(String(DEFAULT_CAPACITY));
  const [volatility, setVolatility] = useState(DEFAULT_VOLATILITY);
  const [workingDays, setWorkingDays] = useState(DEFAULT_MONTHS.map((m) => m.workingDays));

  const capacity = capacityInput.trim() === "" ? Number.NaN : Number(capacityInput);
  const scores = useMemo(() => scoreSuppliers(suppliers, weights), [suppliers, weights]);
  const plan = useMemo(
    () => buildPlan(DEFAULT_MONTHS.map((m, i) => ({ ...m, workingDays: workingDays[i] ?? 0 })), capacity, volatility),
    [capacity, volatility, workingDays],
  );

  const reset = () => {
    setSuppliers(cloneSuppliers());
    setWeights({ ...DEFAULT_WEIGHTS });
    setCapacityInput(String(DEFAULT_CAPACITY));
    setVolatility(DEFAULT_VOLATILITY);
    setWorkingDays(DEFAULT_MONTHS.map((m) => m.workingDays));
  };

  const exportCsv = () => {
    const blob = new Blob([toCsv(plan, scores, suppliers, weights, capacity, volatility)], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "synthetic-sourcing-production-plan.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const scored = scores.filter((s) => s.score !== null).map((s) => s.score ?? 0);
  const spread = scored.length ? Math.max(...scored) - Math.min(...scored) : null;
  const util = plan.valid && plan.totals.planned > 0 ? (plan.totals.demand / plan.totals.planned) * 100 : null;

  const kpis: { label: string; value: number | null; format: (n: number) => string; note: string }[] = [
    { label: "Suppliers compared", value: suppliers.length, format: (n) => n.toFixed(0), note: spread === null ? "Set a weight to score" : `Score spread ${spread.toFixed(1)} pts` },
    { label: "Annual demand (synthetic)", value: plan.valid ? plan.totals.demand : null, format: (n) => Math.round(n).toLocaleString("en-US"), note: `Volatility ±${volatility}%` },
    { label: "Capacity utilization", value: util, format: (n) => `${n.toFixed(0)}%`, note: plan.valid ? `Net ${plan.totals.gap >= 0 ? "+" : ""}${plan.totals.gap.toLocaleString("en-US")} units` : "Fix capacity input" },
    { label: "Bottleneck months", value: plan.valid ? plan.totals.bottlenecks : null, format: (n) => n.toFixed(0), note: "Daily target > capacity" },
  ];

  return (
    <div className="min-h-screen font-sans">
      <header className="bg-hero text-primary-foreground">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
          <div className="mb-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full border border-primary-foreground/30 px-2.5 py-1">Learning prototype</span>
            <span className="rounded-full bg-accent px-2.5 py-1 font-medium text-accent-foreground">All data synthetic</span>
          </div>
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl">Strategic Sourcing &amp; Production Planner</h1>
          <p className="mt-4 max-w-2xl text-base text-primary-foreground/85 sm:text-lg">
            An interactive demo for a fictional apparel brand: score suppliers with transparent weights, test a 12-month demand plan against
            daily capacity, and see where shortfalls appear — all recalculated as you type.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button variant="secondary" onClick={exportCsv} disabled={!plan.valid}><Download /> Export CSV</Button>
            <Button variant="outline" onClick={reset} className="border-primary-foreground/40 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><RotateCcw /> Reset demo</Button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6">
        <section aria-labelledby="summary" className="-mt-20 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex justify-end sm:col-span-2 lg:col-span-4">
            <h2 id="summary" className="sr-only">Executive summary</h2>
            <UpdatesLabel />
          </div>
          {kpis.map((k) => (
            <Card key={k.label} className="p-4 shadow-soft">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{k.label}</p>
              <p className="mt-1 font-mono text-2xl font-semibold">{k.value === null ? "—" : <AnimatedNumber value={k.value} format={k.format} />}</p>
              <p className="text-xs text-muted-foreground">{k.note}</p>
            </Card>
          ))}
        </section>

        <Tabs value={tab} onValueChange={(v) => navigate({ search: { tab: v as Tab }, replace: true, resetScroll: false })}>
          <TabsList className="h-auto w-full justify-start overflow-x-auto p-1 sm:w-auto">
            <TabsTrigger value="sourcing" className="gap-2 px-4 py-2"><Scale className="size-4" />Sourcing</TabsTrigger>
            <TabsTrigger value="production" className="gap-2 px-4 py-2"><BarChart3 className="size-4" />Production plan</TabsTrigger>
            <TabsTrigger value="flow" className="gap-2 px-4 py-2"><Workflow className="size-4" />Process flow</TabsTrigger>
          </TabsList>
          <TabsContent value="sourcing" className="mt-6">
            <SourcingPanel
              suppliers={suppliers}
              weights={weights}
              scores={scores}
              onWeight={(c: Criterion, v) => setWeights((w) => ({ ...w, [c]: v }))}
              onRating={(id, c, v) => setSuppliers((ss) => ss.map((s) => (s.id === id ? { ...s, ratings: { ...s.ratings, [c]: v } } : s)))}
            />
          </TabsContent>
          <TabsContent value="production" className="mt-6">
            <ProductionPanel
              plan={plan}
              capacityInput={capacityInput}
              volatility={volatility}
              workingDays={workingDays}
              onCapacity={setCapacityInput}
              onVolatility={setVolatility}
              onWorkingDays={(i, v) => setWorkingDays((d) => d.map((x, j) => (j === i ? v : x)))}
            />
          </TabsContent>
          <TabsContent value="flow" className="mt-6"><FlowPanel /></TabsContent>
        </Tabs>

        <CourseworkScope />

        <section aria-labelledby="demonstrates" className="grid gap-4">
          <h2 id="demonstrates" className="text-2xl font-semibold tracking-tight">What this demonstrates</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: GitBranch, t: "Supply-chain planning", d: "Linking sourcing, inbound, production, QC and warehousing into one flow." },
              { icon: Scale, t: "Supplier scorecards", d: "Multi-criteria weighted scoring with normalized, visible weights." },
              { icon: FileSpreadsheet, t: "Spreadsheet-style data handling", d: "Editable inputs, input validation and a CSV export of the plan." },
              { icon: LayoutDashboard, t: "Dashboard communication", d: "KPIs, charts and plain-language assumptions for non-specialists." },
            ].map(({ icon: Icon, t, d }) => (
              <Card key={t} className="p-4 shadow-soft">
                <Icon className="mb-2 size-5 text-chart-1" />
                <p className="font-medium">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </Card>
            ))}
          </div>
        </section>

        <section aria-labelledby="formulas" className="grid gap-4 lg:grid-cols-2">
          <Card className="p-5 shadow-soft">
            <h2 id="formulas" className="mb-3 flex items-center gap-2 text-lg font-semibold"><Info className="size-5" />How it's calculated</h2>
            <dl className="grid gap-3 text-sm">
              <div><dt className="font-medium">Normalized weight</dt><dd className="font-mono text-muted-foreground">weight ÷ sum of all weights</dd></div>
              <div><dt className="font-medium">Supplier score (0–100)</dt><dd className="font-mono text-muted-foreground">Σ normalized weight × (rating − 1) ÷ 4 × 100</dd></div>
              <div><dt className="font-medium">Monthly demand</dt><dd className="font-mono text-muted-foreground">base × (1 + volatility × seasonal pattern)</dd></div>
              <div><dt className="font-medium">Daily target</dt><dd className="font-mono text-muted-foreground">demand ÷ working days (n/a if 0 days)</dd></div>
              <div><dt className="font-medium">Planned output · gap</dt><dd className="font-mono text-muted-foreground">capacity × working days · planned − demand</dd></div>
            </dl>
          </Card>
          <Card className="p-5 shadow-soft">
            <h2 className="mb-3 text-lg font-semibold">Limitations</h2>
            <ul className="grid list-disc gap-1.5 pl-5 text-sm text-muted-foreground">
              <li>Fictional suppliers and synthetic numbers; outputs are illustrations, not business results.</li>
              <li>Ratings are subjective 1–5 inputs; the score is only as good as the weights chosen.</li>
              <li>Single aggregate product, no inventory carry-over, overtime, or supplier lead-time constraints in the plan.</li>
              <li>Not connected to any real company, ERP or live system.</li>
            </ul>
          </Card>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto grid max-w-6xl gap-2 px-4 py-6 text-xs text-muted-foreground sm:px-6">
          <p>
            <strong className="text-foreground">Attribution:</strong> University Project (SRH Hamburg), collaborative coursework, 2024–2025; independently rebuilt as an interactive demo in 2026.
            The original Semester 3 Strategic Purchasing coursework was a team effort by Harsh Patil, Mohammad Alkhasawneh and Noelia Machado.
          </p>
          <p>
            This demo is an independent rebuild by Harsh Patil, created with AI assistance (Lovable). It uses the coursework only as a source of themes — no slides, data,
            supplier identities or results are reused. Learning prototype; not a deployed business tool. MIT licensed.
          </p>
        </div>
      </footer>
    </div>
  );
}
