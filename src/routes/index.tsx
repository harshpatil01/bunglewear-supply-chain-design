import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  BarChart3,
  FileSpreadsheet,
  GitBranch,
  Info,
  LayoutDashboard,
  Scale,
  Workflow,
} from "lucide-react";
import {
  DEFAULT_CAPACITY,
  DEFAULT_MONTHS,
  DEFAULT_SUPPLIERS,
  DEFAULT_VOLATILITY,
  DEFAULT_WEIGHTS,
  buildPlan,
  rankSuppliers,
  scoreSuppliers,
  toCsv,
  type Criterion,
  type ScoreResult,
  type Supplier,
  type Weights,
} from "@/lib/planner";
import { Decision } from "@/components/planner/Decision";
import { saveCsv } from "@/lib/save-csv";
import { openRequirements } from "@/lib/planner";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SourcingPanel } from "@/components/planner/SourcingPanel";
import { ProductionPanel } from "@/components/planner/ProductionPanel";
import { FlowPanel } from "@/components/planner/FlowPanel";
import { CourseworkScope } from "@/components/planner/CourseworkScope";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";

const TABS = ["sourcing", "production", "flow"] as const;
type Tab = (typeof TABS)[number];

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } => {
    const t = search["tab"];
    return TABS.includes(t as Tab) ? { tab: t as Tab } : {};
  },
  head: () => ({
    meta: [
      { title: "BungleWear · Sustainable Sourcing & Production Planning" },
      {
        name: "description",
        content:
          "BungleWear’s sustainable solar-modular T-shirt supply chain concept: supplier scoring, demand-based production planning against capacity, and sourcing to warehousing. Interactive learning demo with synthetic data.",
      },
      { name: "twitter:title", content: "BungleWear" },
      {
        property: "og:title",
        content: "BungleWear",
      },
      {
        property: "og:description",
        content:
          "BungleWear’s sustainable solar-modular T-shirt supply chain concept: supplier scoring, demand-based production planning against capacity, and sourcing to warehousing. Interactive learning demo with synthetic data.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const cloneSuppliers = () => DEFAULT_SUPPLIERS.map((s) => ({ ...s, ratings: { ...s.ratings } }));
const rankOneNames = (scores: ScoreResult[]) =>
  rankSuppliers(scores)
    .filter((s) => s.rank === 1)
    .map((s) => s.name);

function Index() {
  const { tab = "sourcing" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const [suppliers, setSuppliers] = useState<Supplier[]>(cloneSuppliers);
  const [weights, setWeights] = useState<Weights>({ ...DEFAULT_WEIGHTS });
  const [capacityInput, setCapacityInput] = useState(String(DEFAULT_CAPACITY));
  const [volatility, setVolatility] = useState(DEFAULT_VOLATILITY);
  const [workingDays, setWorkingDays] = useState(DEFAULT_MONTHS.map((m) => m.workingDays));
  const [rankingFlip, setRankingFlip] = useState<{ previous: string[]; current: string[] } | null>(
    null,
  );

  const capacity = capacityInput.trim() === "" ? Number.NaN : Number(capacityInput);
  const scores = useMemo(() => scoreSuppliers(suppliers, weights), [suppliers, weights]);
  const plan = useMemo(
    () =>
      buildPlan(
        DEFAULT_MONTHS.map((m, i) => ({ ...m, workingDays: workingDays[i] ?? 0 })),
        capacity,
        volatility,
      ),
    [capacity, volatility, workingDays],
  );

  const applyWeights = (next: Weights) => {
    const previous = rankOneNames(scores);
    const current = rankOneNames(scoreSuppliers(suppliers, next));
    setRankingFlip(
      previous.length > 0 && current.length > 0 && previous.join("|") !== current.join("|")
        ? { previous, current }
        : null,
    );
    setWeights(next);
  };

  const [rules, setRules] = useState(openRequirements);
  const open = (value: Tab) => {
    navigate({ search: { tab: value }, replace: true, resetScroll: false });
    document.getElementById("workshop")?.scrollIntoView();
  };
  const reset = () => {
    setRules(openRequirements);
    setSuppliers(cloneSuppliers());
    setWeights({ ...DEFAULT_WEIGHTS });
    setCapacityInput(String(DEFAULT_CAPACITY));
    setVolatility(DEFAULT_VOLATILITY);
    setWorkingDays(DEFAULT_MONTHS.map((m) => m.workingDays));
    setRankingFlip(null);
  };

  const exportCsv = () =>
    saveCsv(
      toCsv(plan, scores, suppliers, weights, capacity, volatility),
      "synthetic-sourcing-production-plan.csv",
    );

  const scored = scores.filter((s) => s.score !== null).map((s) => s.score ?? 0);
  const spread = scored.length ? Math.max(...scored) - Math.min(...scored) : null;
  const util =
    plan.valid && plan.totals.planned > 0 ? (plan.totals.demand / plan.totals.planned) * 100 : null;

  const kpis: {
    label: string;
    value: number | null;
    format: (n: number) => string;
    note: string;
  }[] = [
    {
      label: "Suppliers compared",
      value: suppliers.length,
      format: (n) => n.toFixed(0),
      note: spread === null ? "Set a weight to score" : `Score spread ${spread.toFixed(1)} pts`,
    },
    {
      label: "Annual demand",
      value: plan.valid ? plan.totals.demand : null,
      format: (n) => Math.round(n).toLocaleString("en-US"),
      note: `Volatility ±${volatility}%`,
    },
    {
      label: "Capacity utilization",
      value: util,
      format: (n) => `${n.toFixed(0)}%`,
      note: plan.valid
        ? `Net ${plan.totals.gap >= 0 ? "+" : ""}${plan.totals.gap.toLocaleString("en-US")} units`
        : "Fix capacity input",
    },
    {
      label: "Bottleneck months",
      value: plan.valid ? plan.totals.bottlenecks : null,
      format: (n) => n.toFixed(0),
      note: "Daily target > capacity",
    },
  ];

  return (
    <div className="min-h-screen font-sans">
      <Decision
        suppliers={suppliers}
        weights={weights}
        apply={applyWeights}
        rules={rules}
        setRules={setRules}
        reset={reset}
        open={open}
        exportPlan={exportCsv}
        valid={plan.valid}
      />
      <main className="bw-wrap grid grid-cols-[minmax(0,1fr)] gap-6 py-6">
        <section aria-labelledby="summary" className="grid gap-3 grid-cols-2 lg:grid-cols-4">
          <h2 id="summary" className="sr-only">
            Executive summary
          </h2>
          {kpis.map((k) => (
            <Card key={k.label} className="p-4 shadow-soft">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {k.label}
              </p>
              <p className="mt-1 font-mono text-2xl font-semibold">
                {k.value === null ? "—" : <AnimatedNumber value={k.value} format={k.format} />}
              </p>
              <p className="text-xs text-muted-foreground">{k.note}</p>
            </Card>
          ))}
        </section>

        <Tabs
          id="workshop"
          className="min-w-0 scroll-mt-4"
          value={tab}
          onValueChange={(v) =>
            navigate({ search: { tab: v as Tab }, replace: true, resetScroll: false })
          }
        >
          <TabsList className="h-auto w-full min-w-0 max-w-full justify-start overflow-x-auto p-1 sm:w-auto">
            <TabsTrigger value="sourcing" className="gap-2 px-4 py-2">
              <Scale className="size-4" />
              Sourcing
            </TabsTrigger>
            <TabsTrigger value="production" className="gap-2 px-4 py-2">
              <BarChart3 className="size-4" />
              Production plan
            </TabsTrigger>
            <TabsTrigger value="flow" className="gap-2 px-4 py-2">
              <Workflow className="size-4" />
              Process flow
            </TabsTrigger>
          </TabsList>
          <TabsContent value="sourcing" className="mt-6">
            <SourcingPanel
              suppliers={suppliers}
              weights={weights}
              scores={scores}
              onWeight={(c: Criterion, v) => applyWeights({ ...weights, [c]: v })}
              onPreset={applyWeights}
              rankingFlip={rankingFlip}
              onRating={(id, c, v) => {
                setRankingFlip(null);
                setSuppliers((ss) =>
                  ss.map((s) => (s.id === id ? { ...s, ratings: { ...s.ratings, [c]: v } } : s)),
                );
              }}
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
          <TabsContent value="flow" className="mt-6">
            <FlowPanel />
          </TabsContent>
        </Tabs>

        <section aria-labelledby="demonstrates" className="grid gap-4">
          <h2 id="demonstrates" className="text-2xl font-semibold tracking-tight">
            What this demonstrates
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: GitBranch,
                t: "Supply-chain planning",
                d: "Linking sourcing, inbound, production, QC and warehousing into one flow.",
              },
              {
                icon: Scale,
                t: "Supplier scorecards",
                d: "Multi-criteria weighted scoring with normalized, visible weights.",
              },
              {
                icon: FileSpreadsheet,
                t: "Spreadsheet-style data handling",
                d: "Editable inputs, input validation and a CSV export of the plan.",
              },
              {
                icon: LayoutDashboard,
                t: "Dashboard communication",
                d: "KPIs, charts and plain-language assumptions for non-specialists.",
              },
            ].map(({ icon: Icon, t, d }) => (
              <Card key={t} className="p-4 shadow-soft">
                <Icon className="mb-2 size-5 text-chart-1" />
                <p className="font-medium">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </Card>
            ))}
          </div>
        </section>

        <CourseworkScope />

        <section aria-labelledby="formulas" className="grid gap-4">
          <div>
            <h2
              id="formulas"
              className="flex items-center gap-2 text-2xl font-semibold tracking-tight"
            >
              <Info className="size-6 text-chart-1" />
              Formulas and limitations
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Transparent calculations for exploring decisions, not predicting real outcomes.
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Card className="p-4 shadow-soft">
              <h3 className="font-medium">Weighted supplier score</h3>
              <p className="mt-2 font-mono text-xs leading-relaxed text-muted-foreground">
                normalized weight = weight ÷ total weight
                <br />
                score = Σ normalized weight × (rating − 1) ÷ 4 × 100
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Ratings run from 1–5, so the normalized score runs from 0–100. The shortlist screens
                availability and minimum ratings before ranking. The raw scorecard includes all
                suppliers.
              </p>
            </Card>
            <Card className="p-4 shadow-soft">
              <h3 className="font-medium">Demand volatility</h3>
              <p className="mt-2 font-mono text-xs leading-relaxed text-muted-foreground">
                demand = base × (1 + volatility × seasonal pattern)
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                The slider scales a fixed pattern from −1 to +1. It is deterministic, not a random
                forecast or live demand signal.
              </p>
            </Card>
            <Card className="p-4 shadow-soft">
              <h3 className="font-medium">Capacity and shortfall</h3>
              <p className="mt-2 font-mono text-xs leading-relaxed text-muted-foreground">
                planned output = daily capacity × working days
                <br />
                daily target = demand ÷ working days
                <br />
                gap = planned output − demand
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                A bottleneck has demand above planned output. Zero working days makes the daily
                target unavailable.
              </p>
            </Card>
          </div>
          <Card className="p-5 shadow-soft">
            <h3 className="mb-2 text-lg font-semibold">Limitations</h3>
            <ul className="grid list-disc gap-1.5 pl-5 text-sm text-muted-foreground sm:grid-cols-2 sm:gap-x-8">
              <li>
                Fictional suppliers and synthetic numbers; outputs are illustrations, not business
                results.
              </li>
              <li>
                Ratings are subjective 1–5 inputs; the score is only as good as the weights chosen.
              </li>
              <li>
                One aggregate solar-modular T-shirt product; no module-level calculations, overtime
                or supplier lead-time constraints in the plan.
              </li>
              <li>
                No inventory carry-over in the main plan; pre-build suggestions are independent
                what-ifs.
              </li>
              <li>Not connected to any real company, ERP or live system.</li>
            </ul>
          </Card>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto grid max-w-6xl gap-2 px-4 py-6 text-xs text-muted-foreground sm:px-6">
          <p className="mb-2 text-sm text-foreground">
            Built by Harsh Patil ·{" "}
            <a
              href="https://linkedin.com/in/harshpatil05"
              target="_blank"
              rel="noreferrer"
              className="font-medium underline underline-offset-4"
            >
              LinkedIn
            </a>{" "}
            ·{" "}
            <a
              href="https://github.com/harshpatil01"
              target="_blank"
              rel="noreferrer"
              className="font-medium underline underline-offset-4"
            >
              GitHub
            </a>
          </p>
          <p>
            <strong className="text-foreground">Attribution:</strong> University Project (SRH
            University), collaborative coursework, 2024–2025; independently rebuilt as an interactive
            demo in 2026. The original Semester 3 Strategic Purchasing coursework was a team effort
            by Harsh Patil, Mohammad Alkhasawneh and Noelia Machado.
          </p>
          <p>
            This demo is an independent rebuild by Harsh Patil, created with AI assistance (Lovable
            and Codex). It reuses coursework themes and the team’s fictional BungleWear brand and
            solar-modular T-shirt concept — no slides, data, supplier identities or results are
            reused. Learning prototype; not a deployed business tool. MIT licensed.
          </p>
        </div>
      </footer>
    </div>
  );
}
