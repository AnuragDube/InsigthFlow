# InsightFlow

A modular Data & AI intelligence platform: ingest business data, process it through a governed
Bronze → Silver → Gold pipeline with data-quality gates, explore deterministic metrics on a dashboard,
ask questions in plain English (answered with visible, validated SQL), and query your documents with
cited answers. First domain: e-commerce analytics.

> **Status:** The portfolio MVP includes the retail pipeline, dashboard, offline Ask and Documents,
> forecasting, customer analysis, and KPI CSV export. The default demo runs on localhost.
> The optional pilot sign-in has been tested with a simulated provider. See [project status](docs/STATUS.md).

![Dashboard overview on the UCI Online Retail II sample](docs/images/dashboard-overview.png)

## Quickstart (Windows 11, PowerShell)
Prerequisites: [uv](https://docs.astral.sh/uv/) (installs Python 3.12 itself), Node.js 22, git.

```powershell
git clone https://github.com/AnuragDube/InsigthFlow.git
cd InsigthFlow
uv sync --frozen
Push-Location frontend
npm ci
npm run build
Pop-Location
```

Use the [bundled fixture walkthrough](docs/STATUS.md#offline-rehearsal-setup) for a deterministic
demo. To use the larger public UCI sample instead, run these commands from the repository root.

```powershell
uv run --frozen python scripts/fetch_sample_data.py
$env:INSIGHTFLOW_FRONTEND_DIST = "frontend/dist"
uv run --frozen uvicorn insightflow.api.app:create_app --factory --host 127.0.0.1 --port 8000
```

Open http://127.0.0.1:8000 and choose **Load sample data**. The first run takes a few seconds.
Use **Data → New dataset** to keep later uploads separate from the sample dashboard.
Use **Ask** for supported questions such as “How much did we sell?” or a dashboard metric name.
Each answer includes its applied dates, published run, and parameterized SQL. This works offline.
Use **Documents** to upload small UTF-8 text or Markdown files and search for excerpts with
source line numbers. Document search also works offline.
Use **Forecast** on a published dataset with at least 35 calendar days to compare two
seven-day gross-revenue forecasts and their historical mean absolute errors.
Use **Customers** to compare four segments based on when known customers last bought,
how often they ordered, and how much they spent in the published sales window.
Use **Display currency** on a monetary report to switch between GBP, USD, EUR, and INR.
The first visit displays USD using an editable example rate of 1.30 USD per £1. The browser
remembers the selected currency and applies the configured rate to every displayed date.
Published values, API responses, and CSV exports use GBP.
Use **Download KPI CSV** on Overview to export the selected period with canonical values,
comparison fields, and the published run ID.

For frontend development with hot reload, run the API as above and `npm run dev` in `frontend/`
(http://localhost:5173, proxies `/api`). End-to-end tests: `npm run e2e` in `frontend/`.

Quality gate before committing (Git Bash / Linux / macOS): `scripts/check.sh`.

## Documentation
| Doc | Contents |
|---|---|
| [Status](docs/STATUS.md) | Current phase, pending decisions, blockers — start here |
| [Data profile](docs/DATA_PROFILE.md) | Real-data findings and measured pipeline run |
| [PRD](docs/PRD.md) | Vision, users, journeys, P0/P1/P2 scope, requirements |
| [Architecture](docs/ARCHITECTURE.md) | Modules, technology selection, API design, AI architecture |
| [Data architecture](docs/DATA_ARCHITECTURE.md) | Medallion design, storage layout, metrics, quality, metadata schema |
| [Security](docs/SECURITY.md) | Threat model, SQL sandbox, prompt injection, tenant isolation |
| [Deployment](docs/DEPLOYMENT.md) | Free-tier research, environments, what cannot be free |
| [Roadmap](docs/ROADMAP.md) | Repo structure, roadmaps, test strategy, risks, definition of done |
| [Decisions](docs/decisions/README.md) | Architecture decision records |

## Constraints
₹0 budget · no paid APIs or local LLMs · runs on Windows 11 / 16 GB RAM without Docker, Java or Spark.
