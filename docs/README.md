# Salary management — project documentation

Assessment project: HR-facing salary tool (Rails API + React/Vite), **10k seed**, **TDD-first** delivery.

## Executive summary (what to review)

This repo delivers an end-to-end salary management tool for an **HR Manager** persona in an organization with **~10,000 employees**:

- **Employee management**: add/view/update/delete employees via UI
- **Salary insights**: min/max/avg salary by country, and avg salary for job-title within a country (plus additional distribution metrics)
- **Usability at 10k scale**: pagination, filters, CSV export
- **Production-quality fundamentals**: Docker-first workflow, tests, stable API boundaries, clear code structure

If you only have a few minutes:

- Read: `docs/architecture.md` + `docs/tradeoffs.md`
- Run: `make up`

## Requirements mapping (rubric → implementation)

- **Managing employees (CRUD via UI)**:
  - SPA Employees screen supports create/edit/delete (admin) and view/list (admin/readonly).
  - Employee fields include **full name**, **job title**, **country**, **salary**, plus meaningful org fields like **department** and **employment type**.
- **Salary insights via UI**:
  - Country-level **min/max/avg** salary.
  - **Average by job title within a country**.
  - Extra meaningful metric: **salary percentiles** (p50/p75/p90) to understand distribution.
- **Tech constraints**:
  - Backend: **Rails API** (`api/`) with **SQLite**.
  - UI: **React + Vite + TypeScript** (`frontend/`) with **MUI**.
- **Seeding (10,000 employees + performance)**:
  - Seed tasks generate full names by combining `first_names.txt` + `last_names.txt`.
  - Seed path uses bulk insert patterns to keep it fast and repeatable.
- **Readiness**:
  - Docker Compose + Make targets for reproducible dev/test.
  - API health endpoint + OpenAPI artifact.

## How to run (Docker-first)

From repo root:

- Start stack: `make up`
- API tests: `make api-test`
- Frontend tests: `make frontend-test`
- Seed employees: `make api-seed-employees` (or `make api-db-reset-seed` to reset + reseed)

See `docs/commands.md` for the full command list.

| Document | Purpose |
| -------- | ------- |
| [architecture.md](./architecture.md) | System shape, boundaries, data model, API sketch |
| [tdd-workflow.md](./tdd-workflow.md) | Red–green–refactor, test layers, commit rhythm |
| [solid-principles.md](./solid-principles.md) | How SOLID maps to Rails/React in this repo |
| [development-setup.md](./development-setup.md) | Step-by-step dev setup, Compose, **login accounts** |
| [commands.md](./commands.md) | Local commands, env vars, Makefile; host + Docker |
| [tradeoffs.md](./tradeoffs.md) | Decisions, performance notes, production scale path |
| [cursor-rules/README.md](./cursor-rules/README.md) | Backup templates for `.cursor/rules/*.mdc` (canonical rules live in repo root `.cursor/rules/`) |
| [workspace-services.md](./workspace-services.md) | `api/` + `frontend/` + DB layout, Compose reference, scaffold commands |
| [PROGRESS.md](./PROGRESS.md) | Done / pending / next steps |
| [how-to-use/README.md](./how-to-use/README.md) | Cursor playbooks + how to use `/new-feature` and `/bugfix-debug` |
| [`.cursor/agents/README.md`](../.cursor/agents/README.md) | Project subagent definitions (Cursor-native) |
| [README.md](../README.md) | Run instructions (host + Docker) |
| [DEPLOYMENT.md](../DEPLOYMENT.md) | Build/env notes for real deploys |
| [next-phases.md](./next-phases.md) | Historical plan + backlog (core phases **delivered** on SQLite) |
| [monitoring.md](./monitoring.md) | Health endpoints, OpenAPI URL, JWT env, observability notes |

## Artifacts for reviewers

Artifacts are intentionally committed to make review easier:

- **Trade-offs & decisions**: `docs/tradeoffs.md`
- **Architecture notes**: `docs/architecture.md`
- **Progress / shipped scope**: `docs/PROGRESS.md`

If sharing externally (email/reviewer), include the GitHub repo link and optionally a hosted URL (if deployed).
