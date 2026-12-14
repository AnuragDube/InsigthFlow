import { useCurrency } from "../lib/currency";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ApiError, api } from "../api/client";
import type { Dashboard } from "../api/types";
import { KpiLedger } from "../components/KpiLedger";
import { Provenance } from "../components/Provenance";
import { RankedList } from "../components/RankedList";
import { TrendChart } from "../components/TrendChart";
import { downloadDashboardKpis } from "../lib/dashboardCsv";
import { formatDate, formatDateRange, formatValue } from "../lib/format";

type Preset = "all" | "12m" | "3m" | "30d";
const PRESETS: { id: Preset; label: string }[] = [
  { id: "all", label: "All data" },
  { id: "12m", label: "Last 12 months" },
  { id: "3m", label: "Last 3 months" },
  { id: "30d", label: "Last 30 days" },
];

function shift(iso: string, days: number, months = 0): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (months) {
    const day = d.getUTCDate();
    d.setUTCMonth(d.getUTCMonth() - months, 1);
    const endOfMonth = new Date(d);
    endOfMonth.setUTCMonth(d.getUTCMonth() + 1, 0);
    d.setUTCDate(Math.min(day, endOfMonth.getUTCDate()));
  }
  d.setUTCDate(d.getUTCDate() - days);
  return d.toISOString().slice(0, 10);
}

/** Presets are relative to the last day with data, not to today (historical datasets). */
function presetRange(preset: Preset, max: string): { from?: string; to?: string } {
  if (preset === "all") return {};
  if (preset === "30d") return { from: shift(max, 29), to: max };
  return { from: shift(max, -1, preset === "12m" ? 12 : 3), to: max };
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Monthly charts: say when the first/last month is cut short, so a dip isn't misread. */
export function partialMonthNote(from: string, to: string): string | null {
  const notes: string[] = [];
  const [fy, fm, fd] = from.split("-").map(Number);
  const [ty, tm, td] = to.split("-").map(Number);
  const lastDay = new Date(Date.UTC(ty ?? 0, tm ?? 1, 0)).getUTCDate();
  if (fd !== 1) notes.push(`${MONTH_NAMES[(fm ?? 1) - 1]} ${fy} only has data from ${formatDate(from).replace(/ \d{4}$/, "")}`);
  if (td !== lastDay) notes.push(`${MONTH_NAMES[(tm ?? 1) - 1]} ${ty} only has data up to ${formatDate(to).replace(/ \d{4}$/, "")}`);
  return notes.length ? `${notes.join("; ")}.` : null;
}

function kpi(d: Dashboard, name: string) {
  return d.kpis.find((k) => k.name === name);
}

export function Overview({ datasetId, onOpenData }: { datasetId: string; onOpenData: () => void }) {
  const currency = useCurrency();
  const [preset, setPreset] = useState<Preset>("all");
  const [range, setRange] = useState<{ from?: string; to?: string }>({});
  const lastReport = useRef<Dashboard>(null);
  const q = useQuery({
    queryKey: ["dashboard", datasetId, range.from, range.to],
    queryFn: () => api.dashboard(datasetId, range.from, range.to),
    placeholderData: (prev) => prev,
    retry: (count, error) =>
      count < 3 && !(error instanceof ApiError &&
        (error.status < 500 || error.type === "/errors/published-data-unavailable")),
  });
  useEffect(() => {
    if (q.data && !q.isPlaceholderData) lastReport.current = q.data;
  }, [q.data, q.isPlaceholderData]);

  if (q.error instanceof ApiError && q.error.type === "/errors/no-published-data") {
    return (
      <section className="empty">
        <h1 className="summary">There is nothing to report yet.</h1>
        <p>Add a CSV of order lines or load the sample shop data. The dashboard fills in as soon as the first run passes its quality checks.</p>
        <div className="actions">
          <button type="button" className="btn" onClick={onOpenData}>
            Add data
          </button>
        </div>
      </section>
    );
  }
  if (q.error instanceof ApiError && q.error.type === "/errors/published-data-unavailable") {
    return (
      <section className="empty">
        <h1 className="summary">Published data is unavailable.</h1>
        <p>{q.error.message}</p>
        <div className="actions">
          <button type="button" className="btn" onClick={onOpenData}>Open Data</button>
        </div>
      </section>
    );
  }
  const d = q.data ?? lastReport.current;
  if (!d) {
    return q.error
      ? <p className="notice error" role="alert">{q.error.message}</p>
      : <p className="hint" aria-busy="true">Loading the dashboard…</p>;
  }
  const gross = kpi(d, "gross_revenue");
  const orders = kpi(d, "orders");
  const days =
    (Date.parse(`${d.range.to}T00:00:00Z`) - Date.parse(`${d.range.from}T00:00:00Z`)) / 86_400_000 + 1;
  const choose = (p: Preset) => {
    setPreset(p);
    setRange(presetRange(p, d.range.max));
  };
  const from = q.isPlaceholderData || q.error ? range.from ?? d.range.from : d.range.from;
  const to = q.isPlaceholderData || q.error ? range.to ?? d.range.to : d.range.to;

  return (
    <>
      {!q.error && (
        <h1 className="summary">
          <strong>{formatValue(gross?.value ?? null, "GBP", currency)}</strong> gross revenue from{" "}
          {formatValue(orders?.value ?? null, "count")} orders, {formatDateRange(d.range.from, d.range.to)}.
        </h1>
      )}

      <div className="toolbar">
        <div className="presets" role="group" aria-label="Period">
          {PRESETS.map((p) => (
            <button key={p.id} type="button" className="chip" aria-pressed={preset === p.id} onClick={() => choose(p.id)}>
              {p.id === "all" && d.range.default_limited ? "Latest data" : p.label}
            </button>
          ))}
        </div>
        <label className="field">
          From
          <input
            type="date"
            value={from}
            min={d.range.min}
            max={to}
            onChange={(e) => e.target.value && (setPreset("all"), setRange({ from: e.target.value, to }))}
          />
        </label>
        <label className="field">
          To
          <input
            type="date"
            value={to}
            min={from}
            max={d.range.max}
            onChange={(e) => e.target.value && (setPreset("all"), setRange({ from, to: e.target.value }))}
          />
        </label>
        <button type="button" className="btn quiet" disabled={q.isPlaceholderData || !!q.error} onClick={() => downloadDashboardKpis(d)}>
          Download KPI CSV
        </button>
      </div>

      {q.error ? (
        <p className="notice error" role="alert">{q.error.message}</p>
      ) : (
        <>
          <Provenance freshness={d.freshness} onOpenData={onOpenData} />
          <KpiLedger
            kpis={d.kpis}
            comparison={d.kpis.some((k) => k.previous !== null) ? `vs previous ${days} days` : null}
          />
          <section className="section">
            <h2>Gross revenue by {d.trend.grain}</h2>
            <p className="hint">
              {d.trend.grain === "month"
                ? (partialMonthNote(d.range.from, d.range.to) ?? "Each point is a calendar month.")
                : "Days without sales count as zero."}
            </p>
            <TrendChart trend={d.trend} />
          </section>
          <div className="split">
            <section className="section">
              <h2>Best-selling products</h2>
              <p className="hint">By gross revenue in the period.</p>
              <RankedList items={d.top_products} label="Products by gross revenue" />
            </section>
            <section className="section">
              <h2>Where sales come from</h2>
              <p className="hint">Country on each order line.</p>
              <RankedList items={d.countries} label="Countries by gross revenue" />
            </section>
          </div>
        </>
      )}
    </>
  );
}
