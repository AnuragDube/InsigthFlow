import { fireEvent, screen } from "@testing-library/react";
import { App } from "../App";
import type { Dashboard } from "../api/types";
import { mockFetch, renderWithQuery } from "../test-utils";
import { Overview } from "./Overview";

const dashboard: Dashboard = {
  range: { from: "2009-12-01", to: "2011-12-09", min: "2009-12-01", max: "2011-12-09" },
  kpis: [
    { name: "gross_revenue", label: "Gross revenue", unit: "GBP", description: "Sales value.", value: 19701685.49, previous: null, change: null },
    { name: "orders", label: "Orders", unit: "count", description: "Distinct invoices.", value: 39519, previous: 30000, change: 0.3173 },
    { name: "return_rate_value", label: "Return rate (by value)", unit: "ratio", description: "Returns / gross.", value: 0.0365, previous: 0.03, change: 0.2167 },
  ],
  trend: { metric: "gross_revenue", grain: "month", points: [{ period: "2009-12-01", value: 100 }] },
  top_products: [{ key: "22423", label: "REGENCY CAKESTAND 3 TIER", value: 277656.25 }],
  countries: [{ key: "United Kingdom", label: "United Kingdom", value: 16500000 }],
  freshness: { run_id: "r1", finished_at: "2026-11-24T19:08:47", quality: { passed: 9, warnings: 0, failed: 0 } },
};

afterEach(() => vi.unstubAllGlobals());

it("tells the reader the headline in a sentence and lists every KPI", async () => {
  mockFetch((url) => {
    if (url.includes("/dashboard")) return { body: dashboard };
    if (url.endsWith("/pipeline-runs/r1"))
      return {
        body: {
          id: "r1", data_source_id: "d1", trigger: "sample", status: "succeeded", error_code: null,
          created_at: "", started_at: "", finished_at: "2026-11-24T19:08:47",
          stages: [
            { stage: "silver", status: "succeeded", rows_in: 1067371, rows_out: 1044848, rows_quarantined: 0, duration_ms: 1745 },
            { stage: "gold", status: "succeeded", rows_in: 1044848, rows_out: 1015074, rows_quarantined: null, duration_ms: 1240 },
          ],
        },
      };
    return undefined;
  });
  renderWithQuery(<Overview datasetId="d1" onOpenData={() => {}} />);

  const summary = await screen.findByRole("heading", { level: 1 });
  expect(summary).toHaveTextContent("£19.7M gross revenue from 39,519 orders");
  expect(summary).toHaveTextContent("1 Dec 2009 to 9 Dec 2011");
  expect(screen.getByText("+31.7%")).toBeInTheDocument();
  // A rising return rate is bad news: it must not be styled as good.
  expect(screen.getByText("+0.7 pp")).toHaveClass("down");
  expect(await screen.findByText(/1,067,371/)).toBeInTheDocument();
  expect(screen.getByText("REGENCY CAKESTAND 3 TIER")).toBeInTheDocument();
  // The last month is cut short by the data, so its dip must be explained.
  expect(screen.getByText(/Dec 2011 only has data up to 9 Dec/)).toBeInTheDocument();
});

it("says once that there is nothing earlier to compare with", async () => {
  const none = { ...dashboard, kpis: dashboard.kpis.map((k) => ({ ...k, previous: null, change: null })) };
  mockFetch((url) => (url.includes("/dashboard") ? { body: none } : url.includes("/pipeline-runs/") ? { status: 404, body: {} } : undefined));
  renderWithQuery(<Overview datasetId="d1" onOpenData={() => {}} />);
  expect(await screen.findByText("Nothing earlier to compare with.")).toBeInTheDocument();
  expect(screen.queryByText(/vs previous/)).not.toBeInTheDocument();
});

it("invites the user to load data when nothing is published yet", async () => {
  const fetchMock = mockFetch((url) =>
    url.includes("/dashboard")
      ? { status: 409, body: { type: "/errors/no-published-data", detail: "No data yet." } }
      : undefined,
  );
  renderWithQuery(<Overview datasetId="d1" onOpenData={() => {}} />);
  expect(await screen.findByRole("button", { name: "Add data" })).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledOnce();
});

it("keeps the date fields editable after a rejected range", async () => {
  const report = { ...dashboard, range: { ...dashboard.range, max: "2011-12-11" } };
  mockFetch((url) => {
    if (url.includes("from=2011-12-10")) {
      return { status: 422, body: { type: "/errors/validation-failed", detail: "Choose an earlier start." } };
    }
    if (url.includes("from=2011-12-01")) {
      return { body: { ...report, range: { ...report.range, from: "2011-12-01" } } };
    }
    if (url.includes("/dashboard")) return { body: report };
    return { status: 404, body: {} };
  });
  renderWithQuery(<Overview datasetId="d1" onOpenData={() => {}} />);
  const from = await screen.findByLabelText("From");
  fireEvent.change(from, { target: { value: "2011-12-10" } });
  expect(await screen.findByRole("alert")).toHaveTextContent("Choose an earlier start.");
  expect(screen.getByLabelText("From")).toHaveValue("2011-12-10");
  expect(screen.getByLabelText("To")).toHaveValue("2011-12-09");
  fireEvent.change(screen.getByLabelText("From"), { target: { value: "2011-12-01" } });
  expect(await screen.findByRole("heading", { name: /1 Dec 2011 to 9 Dec 2011/ })).toBeInTheDocument();
});

it("starts the three-month preset on March 1 for a May 31 publication", async () => {
  const monthEnd = { ...dashboard, range: { ...dashboard.range, to: "2011-05-31", max: "2011-05-31" } };
  mockFetch((url) => {
    if (url.endsWith("/dashboard")) return { body: monthEnd };
    if (url.endsWith("/dashboard?from=2011-03-01&to=2011-05-31")) {
      return { body: { ...monthEnd, range: { ...monthEnd.range, from: "2011-03-01" } } };
    }
    return { status: 404, body: {} };
  });
  renderWithQuery(<Overview datasetId="d1" onOpenData={() => {}} />);
  fireEvent.click(await screen.findByRole("button", { name: "Last 3 months" }));
  expect(await screen.findByText(/gross revenue from .*1 Mar 2011 to 31 May 2011/)).toBeInTheDocument();
});

it("refreshes Overview when a run publishes while the tab is open", async () => {
  let published = false;
  mockFetch((url) => {
    if (url.endsWith("/datasets")) {
      return { body: { items: [{ id: "d1", name: "Shop", published_run_id: published ? "r1" : null, created_at: "" }] } };
    }
    if (url.includes("/pipeline-runs?")) {
      return { body: { items: [{ id: "r1", status: published ? "succeeded" : "running" }] } };
    }
    if (url.endsWith("/dashboard")) {
      return published
        ? { body: dashboard }
        : { status: 409, body: { type: "/errors/no-published-data", detail: "No data yet." } };
    }
    return { status: 404, body: {} };
  });
  renderWithQuery(<App />);
  await screen.findByRole("heading", { name: "There is nothing to report yet." });
  published = true;
  expect(await screen.findByRole("heading", { name: /gross revenue from/i }, { timeout: 4000 })).toBeInTheDocument();
});

it("labels a capped default as latest data", async () => {
  const capped = { ...dashboard, range: { ...dashboard.range, default_limited: true } };
  mockFetch((url) => (url.includes("/dashboard") ? { body: capped } : undefined));
  renderWithQuery(<Overview datasetId="d1" onOpenData={() => {}} />);
  expect(await screen.findByRole("button", { name: "Latest data" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

it("offers a path to rebuild when a published file is missing", async () => {
  const openData = vi.fn();
  mockFetch((url) =>
    url.includes("/dashboard")
      ? { status: 503, body: { type: "/errors/published-data-unavailable", detail: "Rebuild the dataset." } }
      : undefined,
  );
  renderWithQuery(<Overview datasetId="d1" onOpenData={openData} />);
  const button = await screen.findByRole("button", { name: "Open Data" });
  button.click();
  expect(openData).toHaveBeenCalledOnce();
});
