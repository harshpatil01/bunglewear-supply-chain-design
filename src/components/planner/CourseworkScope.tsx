import { BookOpen } from "lucide-react";

const TOPICS = [
  { topic: "Sourcing and supplier scoring", coverage: "Modelled", detail: "Fictional supplier scorecards and adjustable weights." },
  { topic: "Production planning vs. capacity", coverage: "Modelled", detail: "Synthetic demand, capacity and bottlenecks." },
  { topic: "Process flow sourcing → warehousing", coverage: "Modelled as explainer", detail: "Play-controlled flow, not a live system." },
  { topic: "Negotiation planning", coverage: "Not modelled", detail: "Explanatory context only." },
  { topic: "Incoterms", coverage: "Not modelled", detail: "Inbound responsibilities are context only." },
  { topic: "Warehousing and KPI monitoring", coverage: "Partly, via the dashboard", detail: "Synthetic KPIs and warehouse stage; no warehouse operations model." },
  { topic: "DELMIA Apriso visibility concept", coverage: "Concept only, not modelled", detail: "No software connected or simulated." },
];

export function CourseworkScope() {
  return (
    <section aria-labelledby="scope" className="min-w-0 grid gap-4">
      <div className="max-w-3xl">
        <h2 id="scope" className="flex items-center gap-2 text-2xl font-semibold tracking-tight"><BookOpen className="size-6 shrink-0 text-chart-1" />Full coursework scope</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Collaborative SRH coursework, Dec 2024 – Jan 2025, compared with this independent 2026 demo.
          The original plan was a university exercise; it was not implemented and its results are not verified here.
        </p>
      </div>
      <div className="overflow-x-auto border-y border-border">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
            <tr>
              <th scope="col" className="w-2/5 px-4 py-3 font-medium">Original coursework</th>
              <th scope="col" className="px-4 py-3 font-medium">Coverage in this demo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {TOPICS.map((t) => (
              <tr key={t.topic}>
                <th scope="row" className="px-4 py-2.5 align-top font-medium">{t.topic}</th>
                <td className="px-4 py-2.5">
                  <span className="font-medium">{t.coverage}</span>
                  <span className="block text-xs text-muted-foreground">{t.detail}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
