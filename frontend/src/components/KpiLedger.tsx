import { useCurrency } from "../lib/currency";
import { useId, useState } from "react";
import type { Kpi } from "../api/types";
import { formatChange, formatExact, formatValue } from "../lib/format";

// Metrics where an increase is bad news (coloured as a decline).
const LOWER_IS_BETTER = new Set(["returns_value", "return_rate_value"]);

function deltaClass(name: string, change: number | null): string {
  if (change === null || change === 0) return "delta";
  const good = LOWER_IS_BETTER.has(name) ? change < 0 : change > 0;
  return `delta ${good ? "up" : "down"}`;
}

function KpiItem({ kpi, comparison }: { kpi: Kpi; comparison: string | null }) {
  const currency = useCurrency();
  const [open, setOpen] = useState(false);
  const defId = useId();
  const isRate = kpi.unit === "ratio";
  let change = kpi.change;
  if (isRate) {
    // Normalize floating-point subtraction noise before rounding for display.
    change = kpi.value === null || kpi.previous === null
      ? null
      : Number((kpi.value - kpi.previous).toPrecision(15));
  }
  return (
    <div className="kpi">
      <dt>
        {kpi.label}
        <button
          type="button"
          className="info"
          aria-expanded={open}
          aria-controls={defId}
          aria-label={`How ${kpi.label} is calculated`}
          onClick={() => setOpen((o) => !o)}
        >
          i
        </button>
      </dt>
      <dd>
        <div className="value" title={formatExact(kpi.value, kpi.unit, currency)}>
          {formatValue(kpi.value, kpi.unit, currency)}
        </div>
        {comparison && (
          <div>
            <span className={deltaClass(kpi.name, change)}>{formatChange(change, isRate ? " pp" : "%")}</span>
            <span className="delta"> {comparison}</span>
          </div>
        )}
        {open && (
          <p className="definition" id={defId}>
            {kpi.description}
          </p>
        )}
      </dd>
    </div>
  );
}

/** `comparison` is null when no metric has an earlier period: then say so once, not per tile. */
export function KpiLedger({ kpis, comparison }: { kpis: Kpi[]; comparison: string | null }) {
  return (
    <>
      {comparison === null && <p className="hint">Nothing earlier to compare with.</p>}
      <dl className="ledger" aria-label="Key metrics">
        {kpis.map((k) => (
          <KpiItem key={k.name} kpi={k} comparison={comparison} />
        ))}
      </dl>
    </>
  );
}
