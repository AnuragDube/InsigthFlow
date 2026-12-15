# InsightFlow project status

## 15 December 2026 portfolio release candidate

The default branch at `5a810d8` includes the dashboard follow-up from PR #16 and KPI export
from PR #15. Its [GitHub Actions run](https://github.com/AnuragDube/InsigthFlow/actions/runs/49350317065)
passed the Linux and Windows backend jobs, frontend job, and secrets scan.

Neither audit commit was in the default branch. `release/portfolio-review` applies `1522a5e`
first and `b6d60c8` second above `5a810d8`. The combined code revision is `0f0567e`.
Authenticated mutations use a workspace-scoped actor reference. Explicit rebuild requests and
local membership changes write audit events in the same transaction as the change. See
[audit event coverage](SECURITY.md#10-audit-logging).

Verification on Windows 11 26H2, build 26300, for `0f0567e`:

| Check | Result |
|---|---|
| Frozen backend dependencies, Python 3.12.13 | `uv sync --frozen` passed |
| Ruff and mypy | Lint passed, 104 files formatted, 72 source files passed mypy |
| Pytest | 165 passed in 192.53 s |
| Node 22.24.0 | `npm ci`, TypeScript and production build passed. Vite reported the existing bundle-size warning |
| Vitest | 20 passed across 4 files in 9.50 s |
| Playwright | 10 passed in 1.2 min across desktop and mobile emulation. Used installed Chrome 158.0.8127.109 after the pinned download timed out |
| Windows quickstart rehearsal | Bundled fixture passed 9 of 9 checks and published 10 KPIs. CSV exported £75.75 in canonical GBP with the selected dates and published run ID. A blocked upload preserved the previous run ID and all KPI values |
| [GitHub CI for `0f0567e`](https://github.com/AnuragDube/InsigthFlow/actions/runs/49511062586) | All four jobs passed, including Linux and Windows backend, frontend, and secrets scan |

The [Windows fixture walkthrough](#offline-rehearsal-setup) is the portfolio demo.
Before using real customer data, verify live identity-provider sign-in, logout, revocation, role
changes, and workspace isolation. Remaining work includes bounded authorization-denial auditing,
retention and deletion, temporary and warehouse storage limits, query deadlines and concurrency
limits, and a restore exercise on the intended pilot setup. Full PostgreSQL application CI is
pending if the pilot uses PostgreSQL.

The dated sections below record earlier milestone evidence.

## 14 December 2026 dashboard follow-up

GitHub's default branch, `m1-data-foundation`, was at `32c71fd` when work resumed.
It includes the M8 currency and KPI CSV features. The local M2 checkout predates this work.

- The dashboard keeps the date inputs editable when a range is rejected. The three- and
  twelve-month presets clamp the calendar subtraction before applying the inclusive start date.
- The empty state appears on the first no-publication response. Run polling stays active
  across tabs and refreshes the dashboard when a new run publishes.
- Rate changes display in percentage points. The API and KPI CSV retain their relative
  change fields. TypeScript build metadata is ignored by Git.
- Windows checks passed with Python 3.12.13 and installed Chrome. Pytest passed 165 tests.
  Ruff lint and formatting and mypy passed. Playwright passed 10 tests across desktop
  and mobile emulation, including publication and the quality gate preserving the prior report.
  Installed Chrome was used after the Playwright Chromium download timed out.
- Frontend type checking, 20 Vitest tests, and the production build passed on Node 22.24.0
  and 24.14.0. Vite reported the existing bundle-size warning.

The following entries document earlier milestones and their original validation.

Updated 25 November 2026 (IST). Interview on Friday, 27 November 2026.

**M1 data foundation and M2 metrics dashboard are implemented.** The M2 reliability and demo
workflow passed Linux validation. The November 27 priority is a rehearsal on Windows 11. Keep the
current application local and use public or synthetic demo data.

**M3 offline foundation is implemented.** The Ask tab maps supported questions and metric names
to the existing registry. It shows the value, applied date range, published run, parameterized SQL,
and metric definition. Unsupported questions are declined. Use the date fields or an ISO date
range in the question. An opt-in Groq adapter passed mocked HTTP integration tests. Live provider
activation and broader natural-language interpretation remain open.

**M4 offline document search is implemented.** The Documents tab accepts UTF-8 TXT and Markdown,
returns matching excerpts with source line numbers, and supports removal. It runs locally with BM25
and returns an empty result when lexical evidence is insufficient.

**M5 private-pilot authorization is underway.** The app factory can accept a trusted
server-side identity resolver. The application looks up the role from a stored membership
keyed by workspace, verified issuer, and verified subject. Viewers may read, ask questions,
and search documents. Editors and owners may mutate datasets and documents. A local operator
can create a workspace, grant or change a role, and revoke membership. The default app remains
a localhost demo. The app supports opt-in browser sessions, signed RFC 9068 access tokens,
and a workspace sign-in screen using OAuth authorization code with PKCE. Integration tests
exercise the callback with a simulated provider and locally signed tokens. Selecting and
connecting a live provider, then verifying sign-in against that provider, remain open.

**M7 pilot audit attribution is implemented for existing mutation events.** Dataset creation,
CSV ingestion and validation failures recorded by ingestion, batch toggles, and document uploads
and deletions carry a workspace-scoped actor reference in authenticated mode. Explicit rebuild
requests record whether a run was queued immediately or coalesced into a follow-up. Pipeline
completion and local membership grants, changes, and revocations use system attribution. Denied
requests remain outside the current coverage. See [Audit logging](SECURITY.md#10-audit-logging).
Linux verification on Python 3.12.14 passed **165 tests in 40.45 s**, with Ruff lint and
formatting and mypy passing. Integration coverage includes workspace-scoped references, session
renewal, normal and coalesced rebuild requests, and idempotent local role changes.

**M6 forecasting baseline is implemented.** The Forecast tab compares the previous-week
seasonal baseline with a four-week matching-weekday average for the next seven days of gross
revenue. Both methods are evaluated on up to four held-out weekly windows. The feature uses
only published data, requires at least 35 calendar days, and treats days without sales as zero.
This is an offline benchmark. The newest sales day may be incomplete.

**M6 customer segmentation is implemented.** The Customers tab summarizes known purchasers
from up to 90 calendar days of published sales using recency, distinct order count, and gross
spend. Four fixed rules make the groups easy to explain. These are descriptive segments.
The Customers tab also reports a historical inactivity backtest. It flags customers at 30
days without a purchase, then measures precision and recall in a separate 30-day holdout.
The full evaluation requires at least 120 days of history. It reports the cohort's overall
inactivity rate as a baseline and returns aggregate results.
Learned clustering and inactivity prediction remain separate roadmap items.
On the published UCI sample, the holdout ending 9 December 2011 contained 2,581 cohort
customers. The rule flagged 1,130 customers, of whom 739 went on to make no purchase.
Precision was 65.4%, recall was 49.7%, and the cohort inactivity rate was 57.6%.
These numbers describe one historical window.

**M7 ingestion hardening has started.** Reloading identical sample files avoids an
unnecessary pipeline run. If ingestion already recorded pending work, a repeat request can
still trigger it. CSV header validation reads at most 16,385 characters and rejects header
lines over 16,384 characters through the normal validation response.

**M7 SQLite backup and restore is implemented.** A local operator can snapshot a stopped
workspace, verify the copied database, and restore it into a fresh directory. The restore
smoke test reads the same published dashboard and documents from the restored workspace.
PostgreSQL backup and live snapshots remain outside this increment.

**M7 workspace CSV quota is implemented.** The default retained-upload quota is 5 GiB per
workspace and can be changed through settings. Concurrent uploads serialize the final
quota check. Same-dataset duplicates reuse their prior ingestion.
The Data page reports retained CSV bytes and the configured quota for the current workspace.

**M8 display currency is implemented.** The Overview, Ask, Forecast, and Customers
tabs share a browser preference for GBP, USD, EUR, or INR. Non-GBP displays require a
user-entered rate per pound. The same rate applies across the displayed date range.
Canonical reports, dataset history, SQL, and quality rules remain denominated in GBP.
The Overview tab can download the displayed period's KPI rows as CSV. The export includes
the published run ID, uses canonical units, and leaves missing comparisons blank.

M5 Linux verification passed **152 backend tests in 25.34 s**, along with Ruff lint,
formatting, and mypy. The authorization test covers all seven mutation routes and
cross-organization access to published analysis and documents.

## Branch and design review

| Ref | Evidence |
|---|---|
| Remote default and `m1-data-foundation` | `c92479e`, including merged customer segmentation |
| `m2-dashboard` | `be8a16e`, eight commits after the shared base `950e869`. Adds metrics, API, SPA and CI coverage |
| Audit | `audit/lead-engineering-2026-11-25`, based on M2. The M1-only publication note was reconciled here |
| Reliability | `fix/m2-dashboard-reliability`, based on the audit branch |
| Demo workflow | `feat/m2-demo-workflow`, based on the reliability branch |
| M3 offline analytics | `feat/m3-offline-analytics`, based on the demo branch |
| M4 offline documents | `feat/m4-offline-documents`, based on the green M3 branch |
| M5 pilot authorization | `feat/m5-pilot-authorization`, based on the merged M4 baseline |
| M5 workspace memberships | `feat/m5-workspace-memberships`, based on merged authorization at `1951dba` |
| M5 browser sessions | `feat/m5-browser-sessions`, based on merged memberships at `4dc67c2` |
| M5 token verification | `feat/m5-token-verification`, based on merged browser sessions at `0d3052c` |
| M5 interactive sign-in | `feat/m5-interactive-sign-in`, based on merged token verification at `cba7bdf` |
| M6 sales forecast | `feat/m6-sales-forecast`, based on merged interactive sign-in at `0ff9fd1` |

Remote branch discovery returned those two branches and no `main` branch. The selected starting
checkout was local `work` at the M1 tip. Phase 1 was approved on 24 November. The architecture,
data and security designs, roadmap, CLAUDE.md and ADRs 0001–0017 were reviewed. The modular monolith,
SQLite metadata, DuckDB/Parquet analytics, and React/Vite UI remain appropriate at the present
scale. ADR-0016 still leaves the authentication approach open. See the [ADR index](decisions/README.md)
and [prior roadmap](ROADMAP.md).

## Independent verification

| Check | M1 `b796cb4` | M2 `be8a16e` |
|---|---|---|
| Linux, Python 3.12.14, pytest 9.2.0, frozen dependencies | 94 passed in 14.16 s | 119 passed in 20.48 s |
| Ruff lint | Passed | Passed |
| Ruff format | 64 already formatted | 73 already formatted |
| mypy | Passed, 49 source files | Passed, 55 source files |
| Frontend, Linux with Node 24.22.3 | No frontend | TypeScript passed. Vitest 13 passed across 3 files. Vite build passed, with a 686.17 kB minified JS chunk warning |
| Playwright | No frontend | 2 passed in 8.3 s (desktop and phone). The proxy blocked the pinned Chrome download. A temporary configuration used installed Chromium 156.0.8078.79 |

The Windows CI matrix is configured for Python. The owner's Windows 11 rehearsal and PostgreSQL
runtime validation were outside this Linux run. The existing PostgreSQL
16 migration spike and earlier UCI results are recorded in [spikes](spikes/README.md) and
[Data Profile](DATA_PROFILE.md). A fresh Linux M2 run downloaded and verified the UCI archive, processed 1,067,371
Silver input rows, published after all 9 checks passed, and returned 10 dashboard KPIs with the
published run ID.

### Reliability branch verification

- `uv run --frozen pytest -o addopts='' -ra` collected and passed **123 tests in 21.55 s**.
  Ruff lint passed, all 74 Python files were formatted, and mypy checked 55 source files.
- `npm run typecheck`, `npm test` and `npm run build` passed on Node 24.22.3.
  Vitest passed **14 tests in 3 files**. The existing Vite chunk-size warning remains.
- `npm run e2e` with an ephemeral configuration for system Chromium 156.0.8078.79
  passed **2 tests in 5.8 s** across desktop and phone.
- The checksum-verified UCI sample was loaded into an isolated SQLite store through the
  current API. The new run published after all nine quality checks passed. The dashboard
  returned ten KPIs and identified that same run.

### Demo workflow branch verification

- Linux backend checks passed on Python 3.12.14. Ruff lint passed, all 74 files were formatted,
  mypy checked 55 source files, and pytest passed **123 tests in 20.18 s**.
- On Node 22.23.5, `npm ci`, `npm run typecheck`, `npm test`, and `npm run build` passed.
  Vitest passed **15 tests in 3 files**. Vite still reports its chunk-size warning.
- Playwright with system Chromium 156.0.8078.79 passed **4 tests in 18.4 s**. Both desktop and
  phone verified the offline sample, dataset creation, rebuild, and a blocked upload leaving
  the prior publication and dashboard totals intact.

### M3 offline verification

- The Groq adapter is injectable through the app factory. Its requests contain question text
  and the metric catalog. It handles abstention, malformed or oversized responses and rate-limit
  errors. The standard app remains offline. Live access, terms, rate limits and quality
  evaluation must be resolved before activation.
- Latest local checks passed: **143 backend tests in 25.89 s**, Ruff lint and format (77 files),
  mypy (57 source files), and **4 browser tests in 20.9 s** using Node 22 and system Chromium.
  GitHub Actions run 45562356067 reported a Windows-only JavaScript MIME mismatch in pytest
  (135 passed, 1 failed). The SPA now explicitly serves JavaScript as `text/javascript`.
  The local regression test simulates the Windows MIME mapping. All four checks passed in GitHub
  Actions run [45563919813](https://github.com/AnuragDube/InsigthFlow/actions/runs/45563919813),
  including Windows backend pytest.

- The validated provider interface is now in place. A provider receives metric descriptions and
  question text and can return a registered metric identifier. Dates are interpreted and
  validated by the server. The running application selects its offline provider by default.
- The follow-up evaluation checked all ten metrics, date-field equivalence, conflicting or invalid
  dates, and rejection of an unregistered metric from a stub provider. Linux checks passed with
  **136 backend tests in 27.09 s**, **15 frontend tests**, and **4 Playwright tests in 19.9 s**
  on system Chromium. Ruff, mypy, TypeScript and the build passed. The owner's Windows 11 rehearsal remains unverified.

- Linux Python 3.12.14. Ruff lint and format passed (74 files formatted), mypy passed
  (55 source files), and pytest passed **129 tests in 24.04 s**.
- Linux Node 22.23.5. TypeScript and Vite build passed with the existing chunk-size warning.
  Vitest passed **15 tests**. Playwright passed **4 tests in 19.8 s** using system Chromium
  156.0.8078.79. Desktop and phone checked the fixture answer, SQL evidence, and an unsupported
  question, alongside both dashboard and quality-gate flows.
- The question text selects a registry entry through whole-question matching. The compiler
  binds dates on the locked read-only Gold connection. Formula metrics show the SQL for their
  operands and the formula definition. Hosted inference, model-generated SQL, and live evaluation
  remain outside the verified scope.

### M4 offline document search

- Documents live in SQLite under an organization-scoped key. List, search, and removal use that
  organization scope. Uploads are limited to 64 KiB and each organization can hold 20 documents.
- Search chunks only the caller's documents and builds an in-memory index for the bounded corpus.
  It returns up to five literal excerpts with one-based line references. Retrieval uses lexical
  overlap and BM25 scoring. A larger evaluation set is still needed to measure relevance.
- Current scope is local demo data, under the same demo-organization context as analytics.
  Hosted answer generation, document ACLs, and durable index versions remain future work.
- Verified on Linux with Python 3.12.14 and Node 22.23.5. Pytest passed **151 tests in 25.11 s**.
  Vitest passed **15 tests**, and Playwright passed **6 tests in 20.0 s** on installed Chromium,
  including document upload, citation, and removal on desktop and phone. Lint, formatting,
  mypy, TypeScript, and the production build passed.

## Capability inventory

| State | Capabilities and limits |
|---|---|
| Implemented | FastAPI liveness/readiness, typed settings, correlated problem responses, SQLite/Alembic, basic system audit events, e-commerce CSV ingestion, batch toggles, run and quality APIs. |
| Implemented | Bronze raw CSV, all-text Parquet, hash and manifest. Silver typing, quarantine, adjustments and overlap handling. Gold sales/returns facts, dimensions and daily aggregates. Gated publication, run inputs and stage records, retry coalescing, startup recovery and pruning. |
| Implemented on M2 | Ten metric definitions, parameterized dashboard/series/breakdown queries, React Overview and Data pages, same-origin SPA with CSP, keyboard-accessible controls designed into the UI. Desktop/phone projects cover the fixture-backed publish path. |
| Partial | Organization-scoped repositories support the demo and opt-in pilot authentication. PostgreSQL compatibility has spike evidence. One server process owns pipeline execution and recovery. The audit trail covers selected writes, with denial logging pending. |
| Implemented | Offline metric questions with parameterized SQL, lexical document search with line citations, simulated pilot sign-in and RBAC, forecast baselines and customer backtests, display currency and KPI CSV export. |
| Planned | Live pilot identity verification, a public read-only mode, full PostgreSQL application CI and tenant RLS, scheduled jobs, operational alerts, connectors, and commercial operations. |

## Pipeline and quality assessment

1. Bronze streams and hashes input, saves immutable files under server-generated IDs and
   deduplicates identical uploads per dataset. A stored batch records durable pending work.
2. Silver uses explicit typing and quarantine, preserving within-batch multiplicity and removing
   overlap across batches via maximum multiplicity. Hand-computed fixtures cover returns,
   adjustments, duplicates, missing customers and precision.
3. Gold materializes trusted SQL into per-run DuckDB and Parquet. Nine declarative checks
   comprise six blocking rules and three warnings. Checks cover quarantine, conservation of
   rows, key completeness, dimensional links and revenue reconciliation. Failed gates preserve
   the prior `published_run_id`.
4. SQLite publishes the pointer and records completion in one transaction. Artifacts live on the
   filesystem, so crash recovery and retention remain operational concerns. Run inputs are
   snapshotted when execution begins. The M2 dashboard reads Gold via the locked, read-only adapter.

## Risks and debt in priority order

| Priority | Finding | Before closing it |
|---|---|---|
| Private pilot blocker | The default demo uses one organization. The optional pilot mode enforces workspace roles and has simulated sign-in and cross-organization HTTP tests. | Verify the live identity provider and workspace isolation on the intended deployment before handling customer data. |
| Addressed | Dashboard freshness, quality and results share a run ID, including when a new publication arrives mid-request. Missing published Gold files return a safe 503. | The fixture walkthrough verifies publication and preservation of the prior report. |
| High before shared deployment | Analytics limits ranges to 3,660 days. Endpoint-level deadlines and concurrency budgets are pending. The CSV quota covers retained source bytes. Temporary uploads and derived storage need separate budgets. | Bound query work and define warehouse retention before sharing. |
| High before parallel workers | Startup recovery treats all active runs as interrupted. Artifact pruning and local storage assume single-process ownership. A process killed before the ingest transaction commits can leave unreferenced files. | Retain one process for now. Test reconciliation and restore, and add durable claims only when a second worker is necessary. |
| Medium | Revenue reconciliation shares Silver eligibility flags with Gold. The overlap warning uses a nonnegative threshold and serves as telemetry. Bronze manifest lacks receipt time and row lineage lacks file/time fields. Country names are trim-only. | Add independent control totals and lineage. Preserve raw values and confirm normalization policy. |
| Medium | Identical sample reloads reuse the stored input. Date parsing quarantines ambiguous Excel-style values. Re-uploading an inactive batch keeps it inactive. | Confirm and document the date and re-upload behavior for pilot users. |
| Medium | The bundle exceeds Vite's default chunk threshold. The threat model describes future security controls alongside shipped controls, and dependency audit gates are absent from CI. | Measure client startup, align the security inventory with evidence, and add dependency checks before a beta. |

## Historical November 27 interview priorities

1. **25 November, P0:** Freeze the M2 demo scope. Keep scope changes out of the
   demo path. Use the checked-in `batch_b.csv` fixture as the guaranteed offline fallback and retain
   the checksum-verified UCI dataset if local rehearsal confirms it.
2. **26 November, P0:** Rehearse the README workflow on Windows 11 with Python 3.12 and Node 22.
   Verify first load, publication, and the Overview and Data views. In a separate fixture dataset,
   publish `batch_b.csv`, then upload `batch_a.csv` and verify that the quality gate keeps the prior run. Prepare a screenshot or short local recording as fallback.
3. **27 November, P0:** Use a five-minute walkthrough. Load data, show run and quality results,
   move to the dashboard and explain a KPI's grain and provenance, then switch to the fixture dataset
   to demonstrate the blocked batch. Prepare answers about overlapping extracts, atomic publication, sandbox limits, and
   the trade-offs of SQLite metadata with DuckDB analytics.
4. **Hold until after the interview:** New AI features, RAG, deployment, infrastructure changes
   and UI redesign. Use any remaining time to rehearse.

## Commercial sequence after the interview

1. **Private pilot.** Verify live sign-in and finish the operational limits, retention, and restore
   work listed in the portfolio release status. Keep deployments and costs subject to owner approval.
2. **AI evaluation.** Use the offline metric catalog and lexical document search in pilot demos.
   Evaluate demand, answer quality, access, quota, and data-handling terms before enabling a live provider.
3. **Pilot and iterate.** Measure repeat use and accuracy with invited users. Prioritize connectors,
   scheduling and monitoring using pilot evidence. Add shared storage or worker infrastructure
   when durability or throughput requirements justify them.
4. **Commercial launch after budget and readiness approval.** Require reliable storage, restore
   drills, tenant isolation assurance, privacy terms, dependency monitoring, incident handling and
   a supported provider plan before taking paid accounts.

## Offline rehearsal setup

After installing dependencies and building the frontend, point the sample loader at a folder
containing only the good fixture. Run from the repository root in PowerShell.

```powershell
$sampleDir = Join-Path ([System.IO.Path]::GetTempPath()) ("insightflow-demo-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $sampleDir | Out-Null
Copy-Item backend/tests/fixtures/ecommerce/batch_b.csv $sampleDir
$env:INSIGHTFLOW_ENVIRONMENT = "demo"
$env:INSIGHTFLOW_SAMPLE_DIR = $sampleDir
$env:INSIGHTFLOW_DATA_DIR = Join-Path $sampleDir "data"
$db = (Join-Path $sampleDir "metadata.sqlite3").Replace([char]92, [char]47)
$env:INSIGHTFLOW_DATABASE_URL = "sqlite:///$db"
$env:INSIGHTFLOW_FRONTEND_DIST = "frontend/dist"
uv run --frozen uvicorn insightflow.api.app:create_app --factory --host 127.0.0.1 --port 8000
```

Open the local dashboard and choose **Load sample data**. Then demonstrate the quality gate
without modifying the sample dataset:

1. In **Data**, show the published run and its nine quality checks. In **Overview**, confirm
   **USD 98.48 gross revenue from 4 orders** with the default example rate, or **£75.75** with
   GBP selected. Open the publication details.
2. Choose **Download KPI CSV**. Show the `gross_revenue` row with `GBP`, `75.75`, the date range,
   and the published run ID.
3. In **Data**, choose **New dataset**, name it `Quality gate rehearsal`, and upload
   `backend/tests/fixtures/ecommerce/batch_b.csv`. Wait for **Published** and note the run.
4. Upload `backend/tests/fixtures/ecommerce/batch_a.csv` to the same rehearsal dataset. Show
   **Blocked by quality checks** and the failed quarantine-ratio check. Return to **Overview** and
   show that the headline and published run stay the same.
5. To demonstrate recovery, choose **Exclude batch_a.csv**. Exclusion queues a fresh run from the
   active files. **Rebuild dashboard** also queues a run explicitly.

The [Windows PowerShell quickstart](../README.md#quickstart-windows-11-powershell) installs the
dependencies and builds the UI. This walkthrough uses the checked-in fixtures and needs no credentials.

Questions to cover in a portfolio walkthrough:

- **How are overlapping exports handled?** Silver keeps the highest count for each identical
  line across uploads, preserving legitimate repeats within a batch.
- **Why does a blocked upload preserve the dashboard?** The runner updates the published
  run pointer only after the blocking checks pass.
- **How can a reviewer trace an exported number?** The CSV includes the period and published
  run ID. The Overview links that publication to its run and quality report.
