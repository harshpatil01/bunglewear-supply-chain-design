# Strategic Sourcing & Production Planner

An interactive learning prototype that scores fictional suppliers with transparent weights and tests a 12-month synthetic demand plan against daily production capacity.

## Learning context

This demo is an **independent 2026 rebuild** inspired by the themes of a **collaborative** SRH Hamburg Semester 3 Strategic Purchasing coursework project (2024–2025). The original coursework deck lists Harsh Patil, Mohammad Alkhasawneh and Noelia Machado as its authors.

- **Collaborative coursework (2024–2025):** a team university project.
- **This demo (2026):** built independently by Harsh Patil with AI assistance from Lovable.

Only the coursework's themes were reused (sourcing, supplier scorecards, demand planning, production capacity, process flow, KPI dashboards). No slides, screenshots, supplier identities or data, commercial terms, costs, certifications, company claims, charts or numeric outputs were copied. The scenario — a fictional apparel brand — and every number in it are new and synthetic.

This is a prototype and learning exercise. It does not represent any real company or system and is not a deployed business tool.

## Coursework scope vs. this demo

The collaborative coursework covered the topics below. Only the topic names are listed; no figures, terms, names or claims from the original materials are reproduced. The original plan was a university exercise — it was not implemented and its results are not verified here.

| Coursework topic | In this demo |
| --- | --- |
| Modular T-shirt product concept | Context only — generic fictional apparel brand, one aggregate product |
| Sourcing criteria & supplier comparison | **Modelled** — fictional supplier scorecards with adjustable weights |
| Negotiation topics | Context only |
| Component cost structure | Context only — cost is a 1–5 rating, no prices |
| Incoterms & inbound responsibilities | Context only — described in the process-flow explainer |
| Demand-led purchasing | Partly — synthetic demand drives the plan; purchase quantities not derived |
| Production planning & automation | Partly — capacity, shortfalls and bottlenecks modelled; automation not |
| Quality checks | Context only — explainer stage |
| Transport & warehousing | Context only — explainer stages |
| DELMIA Apriso process concept | Context only — no software connected or simulated |
| KPI & technology integration | Partly — synthetic KPI cards and charts; no system integration |

The same breakdown appears in the app's "Coursework scope" section.

## Features

- Executive summary with KPI cards (supplier score spread, synthetic annual demand, capacity utilization, bottleneck months).
- **Sourcing:** editable 1–5 ratings for cost, quality, lead time and sustainability for four fictional suppliers; editable weights, normalized automatically; weighted scores shown in a table and a stacked bar chart of each criterion's contribution. No supplier is labelled "best".
- **Production plan:** 12 months of synthetic demand and editable working days; controls for demand volatility and daily capacity; daily targets, planned output, surplus/shortfall and bottleneck flags recalculate instantly with an updating chart. Zero working days and invalid capacity are guarded.
- **Process flow:** animated explainer (sourcing → inbound materials → production → quality check → warehouse) with play/pause; it does not autoplay for visitors who prefer reduced motion. Clearly labelled as an explainer, not a live feed.
- "What this demonstrates" section, formula and limitations panels, reset button and CSV export.
- Keyboard-accessible controls, responsive layout, active tab kept in the URL (`?tab=`).

## Stack

TanStack Start (React 19, TanStack Router, Vite), TypeScript, Tailwind CSS v4, shadcn/ui (Radix), Recharts, lucide-react icons, Vitest.

## Run locally

```bash
bun install
bun run dev      # http://localhost:8080
bun run test     # unit tests
```

## Structure

```text
src/
  lib/planner.ts                 # pure scoring + planning logic, synthetic defaults, CSV builder
  components/planner/
    SourcingPanel.tsx            # weights, scorecard table, contribution chart
    ProductionPanel.tsx          # capacity/volatility controls, chart, monthly table, assumptions
    FlowPanel.tsx                # process-flow explainer animation
  routes/index.tsx               # dashboard page, summary, tabs, formulas, attribution
  test/planner.test.ts           # tests for the formulas and guards
```

## Synthetic data note

All suppliers (named "(fictional)"), regions, ratings, demand figures, working days and capacity values are invented for this demo. Outputs are illustrations of the method, not actual business results.

## Approach and formulas

- **Normalized weight** = weight ÷ sum of weights (if all weights are 0, scores are not computed).
- **Supplier score (0–100)** = Σ normalized weight × (rating − 1) ÷ 4 × 100. A rating of 5 means most favourable (e.g. lowest cost, fastest lead time).
- **Monthly demand** = base demand × (1 + volatility% × fixed seasonal pattern value in [−1, 1]). Deterministic, not random.
- **Daily target** = demand ÷ working days (shown as n/a when working days = 0).
- **Planned output** = daily capacity × working days.
- **Surplus / shortfall** = planned output − demand.
- **Bottleneck** = daily target > daily capacity, or demand with 0 working days.
- Capacity must be a number greater than 0; otherwise the plan shows a validation message instead of results.

## Verified test / setup results

- `bunx vitest run`: 2 test files, 8 tests passed (formula and guard tests in `src/test/planner.test.ts`, plus a routing test).
- The page was loaded and exercised in a headless browser against the local dev server during the build.

## Limitations and possible improvements

- Single aggregate product; no product mix, changeovers, overtime, inventory carry-over or safety stock.
- Supplier lead times are not linked to the production plan's timing.
- Ratings are subjective inputs; no sensitivity analysis yet.
- Possible next steps: inventory carry-over between months, CSV import, scenario comparison, sensitivity of scores to weights.

## What I learned

Turning coursework concepts into working logic: making weighted scoring transparent through normalization, expressing capacity planning as simple, testable formulas, guarding edge cases (zero days, invalid capacity, zero weights), and presenting results so a non-specialist can follow them.

## AI assistance

This demo was built with Lovable, an AI-assisted app builder. The code was generated and iterated with AI assistance.

## Attribution

University Project (SRH Hamburg), collaborative coursework, 2024–2025; independently rebuilt as an interactive demo in 2026.

## License

MIT — see [LICENSE](./LICENSE).
