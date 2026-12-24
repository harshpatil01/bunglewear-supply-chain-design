import { saveCsv } from "@/lib/save-csv";
import {
  ArrowDown,
  ArrowUpRight,
  Download,
  Leaf,
  RotateCcw,
  SlidersHorizontal,
  ShieldCheck,
} from "lucide-react";
import {
  CRITERIA,
  openRequirements,
  priorities,
  shortlist,
  shortlistCsv,
  type Supplier,
  type Weights,
  type Requirements,
} from "@/lib/planner";
import { Scorecard } from "./Scorecard";
import "./decision.css";

interface Props {
  suppliers: Supplier[];
  weights: Weights;
  apply: (w: Weights) => void;
  rules: Requirements;
  setRules: (r: Requirements) => void;
  reset: () => void;
  open: (tab: "sourcing" | "production" | "flow") => void;
  exportPlan: () => void;
  valid: boolean;
}
const short = (s: string) => s.replace(" (fictional)", "");
export function Decision({
  suppliers,
  weights,
  apply,
  rules,
  setRules,
  reset,
  open,
  exportPlan,
  valid,
}: Props) {
  const result = shortlist(suppliers, weights, rules);
  const names = (list: typeof result.leaders) => list.map((r) => short(r.name)).join(" / ");
  const active = priorities.find((p) => CRITERIA.every((c) => p.weights[c.key] === weights[c.key]));
  return (
    <>
      <header className="bw-head">
        <div className="bw-wrap">
          <div className="bw-logo">
            <Leaf />
            BungleWear
          </div>
          <nav>
            <a href="#shortlist">Suppliers</a>
            <button onClick={() => open("production")}>Production</button>
            <button onClick={() => open("flow")}>Process flow</button>
            <a href="#formulas">Method</a>
          </nav>
          <button className="bw-button" onClick={reset}>
            <RotateCcw />
            Reset demo
          </button>
        </div>
      </header>
      <div className="bw-wrap">
        <p className="bw-notice">
          University Project (SRH University) · Strategic Purchasing · Dec 2024 – Jan 2025 · Rebuilt
          as an interactive demo in 2026 with AI assistance · Synthetic data
        </p>
        <section className="bw-hero">
          <div className="bw-hero-copy">
            <div className="bw-eyebrow">
              <span />
              Sustainable apparel
            </div>
            <h1>
              Supplier selection
              <br />& production planning
            </h1>
            <p>
              Source fabric for a T-shirt with a detachable solar panel. Compare suppliers and check
              whether production can meet demand.
            </p>
            <div className="bw-actions">
              <a className="bw-button green" href="#shortlist">
                Compare suppliers <ArrowDown />
              </a>
              <button className="bw-button" onClick={() => open("production")}>
                Plan production <ArrowUpRight />
              </button>
            </div>
          </div>
          <Scorecard suppliers={suppliers} weights={weights} rules={rules} apply={apply} />
        </section>
        <div className="bw-grid" id="shortlist">
          <section className="bw-card">
            <div className="bw-title">
              <h2>Supplier shortlist</h2>
              <button
                className="bw-text"
                onClick={() =>
                  saveCsv(shortlistCsv(suppliers, weights, rules), "bunglewear-shortlist.csv")
                }
              >
                <Download />
                Export CSV
              </button>
            </div>
            <div className="bw-presets" aria-label="Scoring priority">
              {priorities.map((p) => (
                <button
                  key={p.id}
                  aria-pressed={p === active}
                  onClick={() => apply({ ...p.weights })}
                >
                  {p.label.replace("-first", " first")}
                </button>
              ))}
            </div>
            <div className="bw-list">
              {result.list.map(({ supplier: s, reasons, score, rank }) => (
                <div key={s.id} className={"bw-row " + (rank === 1 ? "winner" : "")}>
                  <span className="bw-rank">{rank ?? "–"}</span>
                  <div>
                    <b>{short(s.name)}</b>
                    <small>{s.material}</small>
                  </div>
                  {reasons.length ? (
                    <span className="bw-blocked">{reasons.join(" · ")}</span>
                  ) : score.score === null ? (
                    <span className="bw-blocked">Unscored</span>
                  ) : (
                    <div className="bw-bar">
                      <i>
                        <em style={{ width: score.score + "%" }} />
                      </i>
                      <b>
                        {score.score.toFixed(1)}
                        <small> / 100</small>
                      </b>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="bw-foot">
              <span>
                {active?.label ?? "Custom"} weights · {result.eligible} eligible
              </span>
              <button className="bw-text" onClick={() => open("sourcing")}>
                Edit ratings & weights <ArrowUpRight />
              </button>
            </div>
          </section>
          <aside className="bw-card">
            <div className="bw-title">
              <SlidersHorizontal />
              <h2>Buying requirements</h2>
            </div>
            <div className="bw-rules">
              {(["quality", "sustainability"] as const).map((k) => (
                <label key={k}>
                  Minimum {k}
                  <select
                    value={rules[k]}
                    onChange={(e) => setRules({ ...rules, [k]: Number(e.target.value) })}
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n === 1 ? "Any rating" : n + " / 5"}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <label>
                Unavailable supplier
                <select
                  value={rules.unavailable}
                  onChange={(e) => setRules({ ...rules, unavailable: e.target.value })}
                >
                  <option value="">None</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {short(s.name)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div role="status" className="bw-choice">
              <b>
                <ShieldCheck />
                {!result.eligible
                  ? "No eligible suppliers"
                  : !result.leaders.length
                    ? "Set a positive weight"
                    : result.leaders.length > 1
                      ? "Joint leaders"
                      : "Top eligible supplier"}
              </b>
              {result.leaders.length ? (
                <>
                  <strong>{names(result.leaders)}</strong>
                  <p>
                    {result.backup.length
                      ? "Next in line · " + names(result.backup)
                      : "No further eligible suppliers."}
                  </p>
                </>
              ) : (
                <p>
                  {result.eligible
                    ? "Open Edit ratings & weights or select a preset."
                    : "Review the minimum ratings or availability."}
                </p>
              )}
            </div>
            <button className="bw-text" onClick={() => setRules(openRequirements)}>
              <RotateCcw />
              Clear requirements
            </button>
          </aside>
        </div>
        <div className="bw-foot bw-caption">
          <span>
            Requirements filter the shortlist only. The production plan and raw scorecard stay
            independent.
          </span>
          <button className="bw-text" onClick={exportPlan} disabled={!valid}>
            <Download />
            Export full plan
          </button>
        </div>
      </div>
    </>
  );
}
