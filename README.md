# Pantra Portfolio Lab
### Applied AI · Digital transformation · Construction intelligence
**Portfolio project by Omar Azizi** · Python, JavaScript, SQL, BPMN 2.0

A local, reproducible web application exploring three business problems at the intersection of engineering, software and process management. Development and packaging were AI-assisted. All demonstration inputs are synthetic. This is a portfolio prototype, not a production or customer deployment.

![Architecture: browser, HTTP API and three Python modules](docs/architecture.svg)

[![Verify portfolio](https://github.com/bleachix/pantra-portfolio-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/bleachix/pantra-portfolio-lab/actions/workflows/ci.yml)

## See the results in 90 seconds

**[Launch the live interactive showcase](https://bleachix.github.io/pantra-portfolio-lab/)** — no installation required. Explore the generated demo output and change process assumptions. It replays actual synthetic demo results rather than exposing the Python service to the internet.

| Use case | What the local prototype does | Reproduced demo result |
|---|---|---|
| **Construction Intelligence** | Extracts PDF/text, classifies documents, checks completeness and conflicting project identifiers with source evidence. Optional local LLM answer over retrieved passages. | 4/4 files readable; 4/4 required types detected; 1 intentionally introduced project-ID conflict, traceable to file/page. |
| **Process Transformation Studio** | Models current vs target process, calculates time/cost scenarios and exports BPMN 2.0 diagrams. | 60 → 33 min per case; modeled 27 h/month and €880/month net time-value potential after recurring costs. |
| **Business Performance Dashboard** | Validates CSVs, aggregates metrics, filters months, visualizes revenue/costs and simulates scenarios. | 12 synthetic months: €555,600 revenue; €450,800 costs; 18.86% modeled margin; 85.68% utilization. |

No real customer savings, contractual compliance, or prediction accuracy is claimed.

## Run locally

Requires Python 3.10+ and pip. No Node or cloud account is required for the runtime.

```bash
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
python -m pip install -r requirements.txt
python -m app.server
```

Open **http://127.0.0.1:8767**. Select each module and load its demo. On macOS, `bash start.command` is an alternative. For the full German operating guide, see [USER_GUIDE_DE.md](docs/USER_GUIDE_DE.md).

### Validate the project independently

```bash
python -m unittest discover -s tests -v
python scripts/verify_demo.py
python integrations/sql_demo.py
node --check web/app.js             # optional, requires Node
node tests/test_showcase.js         # static showcase calculator and DOM harness
```

**Release verification:** 24 Python unit and HTTP tests passed locally on 28 December 2026; all three demo outputs were reproduced and SQL totals matched the dashboard. JavaScript syntax checked; static showcase calculator and a minimal DOM/event harness passed (not a browser test). [GitHub Actions verification](https://github.com/bleachix/pantra-portfolio-lab/actions/runs/52200228860) passed on Python 3.10 and 3.12, including the Playwright browser end-to-end smoke test. The public GitHub Pages scenario calculator was also tested live with changed inputs and reset to the verified baseline. Vendor integrations are not live verified.

## Case studies

- [Six-page illustrated case study (PDF)](docs/CASE_STUDY.pdf) — design, source-linked construction evidence, process sensitivity, analytics and validation roadmap.

- [Construction Intelligence](portfolio/BAU_CASE.md) — rule-based document extraction and retrieval, with file/page evidence.
- [Process Transformation Studio](portfolio/PROCESS_CASE.md) — transparent ROI calculation and BPMN export.
- [Business Performance Dashboard](portfolio/BI_CASE.md) — CSV validation, aggregation, scenario modelling and SQL cross-check.

## Architecture & implementation

```
Browser: HTML + CSS + JavaScript (state and rendering)
    │ local HTTP / JSON
    ▼
app/server.py — endpoint routing, request limits, local-only binding
    │ calls
app/engine.py — pure processing and business rules
    ├─ pypdf + regex + lexical retrieval
    ├─ process metrics + BPMN XML
    └─ CSV schema + KPI calculations
    ↳ optional: local Ollama endpoint for grounded response generation
```

| Path | Purpose |
|---|---|
| `app/` | Python backend, extraction and computation |
| `web/` | Local browser frontend |
| `examples/` | Synthetic demo data, safe to reproduce |
| `tests/` | Unit, HTTP and optional browser tests |
| `integrations/` | SQL, DAX, Databricks notebook, n8n workflow, BPMN and AWS design |
| `portfolio/` | Generated example outputs and case studies |
| `docs/` | Recruiter-friendly static showcase and operating documentation |
| `scripts/verify_demo.py` | Reproduce and assert all three demo outputs |

## What is actually implemented?

| Technology | Status |
|---|---|
| Python / pypdf / regex / HTTP JSON / HTML CSS JavaScript | Implemented; local unit and HTTP tests passed |
| SQLite SQL | Executed, aggregates cross-checked |
| BPMN 2.0 | XML export implemented and tested; proprietary SAP Signavio import not yet verified |
| Ollama | Optional local endpoint integration implemented; real model response not tested in build environment |
| Databricks / PySpark | Notebook prepared for corpus ingestion, deduplication and data quality; not executed on workspace |
| Power BI | CSV and DAX measures supplied; not executed in native Power BI |
| n8n | Synthetic manual workflow exported; not tested in a live n8n instance |
| AWS | Architecture proposal; not deployed |

## Design choices, limits and next steps

The rules are explainable and return source references; there is no OCR, full IFC schema validation, semantic vector index or guaranteed engineering judgement. The process calculator treats theoretical time-value as a scenario, not realized financial savings. The dashboard is not an accounting system.

The Python service intentionally listens only on localhost. No authentication, multi-tenant isolation or production data handling. Do not expose it directly on the public internet. The static showcase does not accept uploads and contains only generated demo data.

Next: annotate a set of authorized documents, measure precision/recall and review time, refine rules based on failure modes, and validate a narrow workflow with real users before implementing a production platform. See [development roadmap](docs/ROADMAP.md).

This repository is intended for demonstration and review. No third-party customer material is included. No distribution license has been selected.

For the release checklist, public visibility review and Pages setup, see [Publishing](docs/PUBLISHING.md).
