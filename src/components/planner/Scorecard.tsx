import { useLayoutEffect, useRef } from "react";
import {
  CRITERIA,
  normalizeWeights,
  priorities,
  shortlist,
  type Requirements,
  type Supplier,
  type Weights,
} from "@/lib/planner";
import { AnimatedNumber } from "@/components/motion/AnimatedNumber";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

interface Props {
  suppliers: Supplier[];
  weights: Weights;
  rules: Requirements;
  apply: (w: Weights) => void;
}

const short = (s: string) => s.replace(" (fictional)", "");

/**
 * Supplier scorecard for the hero. Ratings, weights and the stacked score
 * come straight from planner.ts. Rows re-sort and bars re-fill only when the
 * visitor picks a priority, and the move is skipped under reduced motion.
 */
export function Scorecard({ suppliers, weights, rules, apply }: Props) {
  const reduced = useReducedMotion();
  const result = shortlist(suppliers, weights, rules);
  const nw = normalizeWeights(weights);
  const active = priorities.find((p) => CRITERIA.every((c) => p.weights[c.key] === weights[c.key]));

  // FLIP: remember each row's top, then slide rows from their old place.
  const rows = useRef(new Map<string, HTMLElement>());
  const tops = useRef(new Map<string, number>());
  const order = result.list.map((r) => r.supplier.id).join();
  useLayoutEffect(() => {
    rows.current.forEach((el, id) => {
      const top = el.offsetTop;
      const was = tops.current.get(id);
      tops.current.set(id, top);
      if (reduced || was === undefined || was === top) return;
      el.animate([{ transform: `translateY(${was - top}px)` }, { transform: "translateY(0)" }], {
        duration: 520,
        easing: "cubic-bezier(.2,.8,.2,1)",
      });
    });
  }, [order, reduced]);

  return (
    <section className="bw-score" aria-labelledby="score-title">
      <div className="bw-score-head">
        <div>
          <p>Supplier scorecard · synthetic ratings</p>
          <h2 id="score-title">Fabric suppliers, weighted</h2>
        </div>
        <div className="bw-score-tabs" role="group" aria-label="Scoring priority">
          {priorities.map((p) => (
            <button key={p.id} aria-pressed={p === active} onClick={() => apply({ ...p.weights })}>
              {p.label.replace("-first", "")}
            </button>
          ))}
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th scope="col">Supplier</th>
            {CRITERIA.map((c) => (
              <th scope="col" key={c.key}>
                <span className={`bw-key k-${c.key}`} aria-hidden="true" />
                {c.label}
                <small>{nw ? Math.round(nw[c.key] * 100) + "%" : "–"}</small>
              </th>
            ))}
            <th scope="col">Score</th>
          </tr>
        </thead>
        <tbody>
          {result.list.map(({ supplier: s, score, rank, reasons }) => (
            <tr
              key={s.id}
              ref={(el) => {
                if (el) rows.current.set(s.id, el);
                else rows.current.delete(s.id);
              }}
              className={rank === 1 ? "lead" : reasons.length ? "out" : ""}
            >
              <th scope="row">
                <span className="bw-rank">{rank ?? "–"}</span>
                <span>
                  {short(s.name)}
                  <small>{s.material}</small>
                </span>
              </th>
              {CRITERIA.map((c) => (
                <td key={c.key}>
                  <span className="bw-pips" aria-label={`${s.ratings[c.key]} of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <i key={n} className={n <= s.ratings[c.key] ? `k-${c.key}` : undefined} />
                    ))}
                  </span>
                </td>
              ))}
              <td className="bw-total">
                {reasons.length ? (
                  <span className="bw-out">{reasons[0]}</span>
                ) : score.score === null ? (
                  "–"
                ) : (
                  <>
                    <b>
                      <AnimatedNumber value={score.score} format={(n) => n.toFixed(1)} />
                    </b>
                    <span className="bw-stack" aria-hidden="true">
                      {CRITERIA.map((c) => (
                        <i
                          key={c.key}
                          className={`k-${c.key}`}
                          style={{ width: score.contributions[c.key] + "%" }}
                        />
                      ))}
                    </span>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="bw-score-foot">
        Score = Σ weight × (rating − 1) / 4 × 100. Bars show each criterion&apos;s share. Pick a
        priority to re-rank.
      </p>
    </section>
  );
}
