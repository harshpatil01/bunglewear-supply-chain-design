# BungleWear

**Sustainable Sourcing & Production Planning**

An end-to-end procurement and supply chain concept for a sustainable solar-modular T-shirt: supplier scoring and selection, demand-based production planning against capacity, and the flow from sourcing to warehousing.

- [Live demo](https://bunglewear-supply-chain-design.lovable.app)
- [Code](https://github.com/harshpatil01/bunglewear-supply-chain-design)

## Try the supplier shortlist

1. Select **Cost first**. Meridian Fibres leads on weighted score.
2. Set **Minimum quality** to 4 out of 5. Northwind Textiles now leads the eligible suppliers.
3. Mark Northwind unavailable. Alder & Weft is the remaining option. Increase minimum sustainability to 5 to see the no-match state.

These results apply to the fictional starting ratings. Minimum criteria and availability determine eligibility before ranking. Equal scores share a rank. Suppliers with the next distinct rank appear as alternatives. If all weights are zero, the tool shows no ranked choice. **Export CSV** includes the supplier ratings, weights, thresholds, exclusions and eligible ranks. **Export full plan** keeps the original unfiltered scorecard and monthly production estimates.

The sourcing comparison assumes the fabrics are suitable alternatives for this exercise. Material compatibility, contract terms, certification evidence and supplier capacity would require separate checks before a purchase. The shortlist does not change production capacity.

## Learning context

This demo is an **independent 2026 rebuild** inspired by the themes of a **collaborative** SRH University Semester 3 Strategic Purchasing coursework project (2024–2025). The original coursework deck lists Harsh Patil, Mohammad Alkhasawneh and Noelia Machado as its authors.

- **Collaborative coursework (2024–2025):** a team university project.
- **This demo (2026):** built independently by Harsh Patil with AI assistance from Lovable and Codex.

The coursework's themes and the student team's fictional BungleWear brand and sustainable solar-modular T-shirt concept (a T-shirt with a detachable solar module) are reused. No slides, screenshots, supplier identities or data, commercial terms, costs, certifications, company claims, charts or numeric outputs were copied. Every numeric input and supplier identity in this demo is new and synthetic. The T-shirt is treated as one aggregate product; its solar module is conceptual, not separately modelled.

University project (SRH University), Strategic Purchasing coursework, Dec 2024 – Jan 2025 · independently rebuilt as an interactive demo in 2026 with Lovable and AI assistance · synthetic data

This is a prototype and learning exercise. It does not represent any real company or system and is not a deployed business tool.

## Full coursework scope

The collaborative coursework covered the topics below, alongside the modular T-shirt concept, component cost structure, demand-led purchasing, automation, quality checks and transport. Only themes and the approved fictional brand/product concept are reused; no figures, commercial terms or claims from the original materials are reproduced. The original plan was a university exercise — it was not implemented and its results are not verified here.

| Coursework topic | In this demo |
| --- | --- |
| Sourcing and supplier scoring | **Modelled** — fictional supplier scorecards and adjustable weights |
| Production planning vs. capacity | **Modelled** — synthetic demand, capacity and bottlenecks |
| Process flow sourcing → warehousing | **Modelled as explainer** — Play-controlled flow, not a live system |
| Negotiation planning | **Not modelled** — explanatory context only |
| Incoterms | **Not modelled** — inbound responsibilities are context only |
| Warehousing and KPI monitoring | **Partly, via the dashboard** — synthetic KPIs and warehouse stage; no warehouse operations model |
| DELMIA Apriso visibility concept | **Concept only, not modelled** — no software connected or simulated |

The same short table appears in the app's "Full coursework scope" section near "Formulas and limitations".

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
    Decision.tsx                 # shortlist, buying requirements and backup options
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

- BungleWear’s sustainable solar-modular T-shirt is one aggregate product; no module-level calculations, product mix, changeovers, overtime, inventory carry-over or safety stock.
- Supplier lead times are not linked to the production plan's timing.
- Ratings are subjective inputs; no sensitivity analysis yet.
- Possible next steps: inventory carry-over between months, CSV import, scenario comparison, sensitivity of scores to weights.

## What I learned

Turning coursework concepts into working logic: making weighted scoring transparent through normalization, expressing capacity planning as simple, testable formulas, guarding edge cases (zero days, invalid capacity, zero weights), and presenting results so a non-specialist can follow them.

## AI assistance

This demo was built with Lovable, an AI-assisted app builder. The code was generated and iterated with AI assistance.

## Attribution

University Project (SRH University), collaborative coursework, 2024–2025; independently rebuilt as an interactive demo in 2026.

## License

MIT — see [LICENSE](./LICENSE).
