"use client";
import { useEffect, useState } from "react";
import { Icon } from "@/components/ui/icon";
type Row = {
  propertyId: string;
  property: string;
  code: string;
  ownerType: string;
  grossIncome: number;
  recordedExpenses: number;
  allowableExpenseEstimate: number;
  chargeableIncome: number;
  estimatedTax: number;
  rate: number;
  needsReview: number;
};
type Report = {
  period: { label: string };
  summary: {
    grossIncome: number;
    recordedExpenses: number;
    estimatedTax: number;
    payments: number;
    costRecords: number;
  };
  properties: Row[];
  evidenceCoverage: { withEvidence: number; total: number };
  assumptions: string[];
};
const ugx = (value: number) =>
  new Intl.NumberFormat("en-UG", {
    style: "currency",
    currency: "UGX",
    maximumFractionDigits: 0,
  }).format(value);
export function TaxReadinessScreen({ currentYear }: { currentYear: number }) {
  const [year, setYear] = useState(currentYear);
  const [data, setData] = useState<Report | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    fetch(`/api/tax-readiness?year=${year}`, { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.message);
        setData(result.data);
      })
      .catch((caught) =>
        setError(
          caught instanceof Error ? caught.message : "Report unavailable.",
        ),
      );
  }, [year]);
  return (
    <>
      <section className="page-heading module-heading">
        <div>
          <div className="eyebrow live-eyebrow">
            <i />
            URA readiness workspace
          </div>
          <h1>Rental tax readiness</h1>
          <p>
            Reconcile actual rent collected, evidenced property costs and
            configurable estimates before professional review and filing.
          </p>
        </div>
        <div className="heading-actions">
          <label className="tax-year">
            Income year starts{" "}
            <select
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
            >
              {[year - 2, year - 1, year, year + 1].map((value) => (
                <option key={value} value={value}>
                  {value}/{String(value + 1).slice(-2)}
                </option>
              ))}
            </select>
          </label>
          <button
            className="button button-ghost"
            onClick={() => window.print()}
          >
            <Icon name="document" />
            Print working paper
          </button>
        </div>
      </section>
      {error && <div className="workspace-alert error">{error}</div>}
      {!data ? (
        <div className="panel data-state">
          <span className="spinner dark" />
          Building tax working paper...
        </div>
      ) : (
        <>
          <section className="tax-summary-grid">
            <article>
              <span>Verified rent collected</span>
              <strong>{ugx(data.summary.grossIncome)}</strong>
              <small>{data.summary.payments} completed payment records</small>
            </article>
            <article>
              <span>Property costs recorded</span>
              <strong>{ugx(data.summary.recordedExpenses)}</strong>
              <small>
                {data.evidenceCoverage.withEvidence} of{" "}
                {data.evidenceCoverage.total} costs have evidence
              </small>
            </article>
            <article>
              <span>Estimated rental tax</span>
              <strong>{ugx(data.summary.estimatedTax)}</strong>
              <small>Working estimate, not a filed return</small>
            </article>
          </section>
          <section className="panel tax-working-paper">
            <header>
              <div>
                <span className="form-kicker">
                  Income year {data.period.label}
                </span>
                <h2>Property calculation schedule</h2>
              </div>
              <a
                href="https://ura.go.ug/en/rental-income-tax-2/"
                target="_blank"
                rel="noreferrer"
              >
                Review current URA guidance <Icon name="arrow" />
              </a>
            </header>
            <div className="tax-table">
              <div className="tax-row tax-head">
                <span>Property / owner</span>
                <span>Gross rent</span>
                <span>Recorded costs</span>
                <span>Allowable estimate</span>
                <span>Rate</span>
                <span>Tax estimate</span>
              </div>
              {data.properties.map((row) => (
                <div className="tax-row" key={row.propertyId}>
                  <span>
                    <strong>{row.property}</strong>
                    <small>
                      {row.code} · {row.ownerType.replaceAll("_", " ")}
                      {row.needsReview
                        ? ` · ${row.needsReview} cost(s) need review`
                        : ""}
                    </small>
                  </span>
                  <b>{ugx(row.grossIncome)}</b>
                  <b>{ugx(row.recordedExpenses)}</b>
                  <b>{ugx(row.allowableExpenseEstimate)}</b>
                  <b>{row.rate}%</b>
                  <b>{ugx(row.estimatedTax)}</b>
                </div>
              ))}
            </div>
            <footer>
              <strong>Calculation safeguards</strong>
              <ul>
                {data.assumptions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <p>
                This schedule supports record keeping and review. It does not
                submit a URA return or replace advice from a qualified tax
                practitioner.
              </p>
            </footer>
          </section>
        </>
      )}
    </>
  );
}
