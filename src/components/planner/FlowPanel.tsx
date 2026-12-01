import { useEffect, useState } from "react";
import { ClipboardCheck, Factory, Pause, Play, Search, Truck, Warehouse } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const STAGES = [
  { icon: Search, title: "Sourcing", text: "Compare suppliers with a weighted scorecard and agree on what to buy." },
  { icon: Truck, title: "Inbound materials", text: "Fabric and trims arrive; lead time decides how early orders must be placed." },
  { icon: Factory, title: "Production", text: "Cutting and sewing run against a daily target set by demand and working days." },
  { icon: ClipboardCheck, title: "Quality check", text: "Finished garments are inspected before release." },
  { icon: Warehouse, title: "Warehouse", text: "Released stock is stored and made available for orders." },
];

export function FlowPanel() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    // Autoplay only for visitors who have not asked for reduced motion.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setActive((a) => (a + 1) % STAGES.length), 3200);
    return () => clearInterval(t);
  }, [playing]);

  const current = STAGES[active] ?? STAGES[0]!;

  return (
    <div className="grid gap-6 animate-fade-up">
      <Card className="p-5 shadow-soft">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <span className="mb-2 inline-block rounded-full bg-accent/25 px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
              Explainer animation — not a live feed
            </span>
            <h3 className="text-lg font-semibold">How material moves through the plan</h3>
            <p className="text-sm text-muted-foreground">A simplified, illustrative walk-through. Nothing here reflects real-time data.</p>
          </div>
          <Button variant="outline" onClick={() => setPlaying((p) => !p)} aria-pressed={playing} className="shrink-0">
            {playing ? <Pause /> : <Play />} {playing ? "Pause" : "Play"}
          </Button>
        </div>

        <ol className="grid gap-3 md:grid-cols-5" aria-label="Process stages">
          {STAGES.map((s, i) => {
            const Icon = s.icon;
            const on = i === active;
            return (
              <li key={s.title} className="relative">
                <button
                  type="button"
                  onClick={() => { setActive(i); setPlaying(false); }}
                  aria-current={on ? "step" : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-all duration-300 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring md:flex-col md:text-center ${
                    on ? "border-primary bg-primary text-primary-foreground shadow-soft md:-translate-y-1" : "border-border bg-card hover:bg-muted"
                  }`}
                >
                  <span className={`grid size-10 shrink-0 place-items-center rounded-full ${on ? "bg-accent text-accent-foreground" : "bg-muted text-foreground"}`}>
                    <Icon className="size-5" />
                  </span>
                  <span className="text-sm font-medium">
                    <span className="mr-1 font-mono text-xs opacity-70">{i + 1}.</span>{s.title}
                  </span>
                </button>
                {i < STAGES.length - 1 && (
                  <div aria-hidden className="absolute top-1/2 -right-3 hidden h-0.5 w-3 overflow-visible bg-border md:block">
                    <div className={`h-full bg-accent transition-all duration-700 ${i < active ? "w-full" : "w-0"}`} />
                    {playing && i === active && <span data-testid="flow-signal" className="flow-signal" />}
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {/* Signal track: travels only while Play is on; stops on Pause or a stage click. */}
        <div aria-hidden className="relative mt-4 h-1 overflow-hidden rounded-full bg-muted">
          <div className="absolute inset-y-0 left-0 rounded-full bg-accent/60 transition-[width] duration-700 ease-out" style={{ width: `${((active + 1) / STAGES.length) * 100}%` }} />
          {playing && <span key={active} className="flow-track-dot" style={{ left: `${(active / STAGES.length) * 100}%`, width: `${100 / STAGES.length}%` }} />}
        </div>

        <div className="mt-6 rounded-lg bg-muted p-4" aria-live="polite">
          <p className="text-sm font-semibold">{current.title}</p>
          <p className="text-sm text-muted-foreground">{current.text}</p>
        </div>
      </Card>
    </div>
  );
}
