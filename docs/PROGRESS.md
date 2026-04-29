# Progress

This file tracks what’s done, what’s pending, and the next implementation steps.

## Done

- **Docs baseline**: architecture, TDD workflow, SOLID guidance, trade-offs, workspace layout.
  - `docs/README.md`, `docs/architecture.md`, `docs/tdd-workflow.md`, `docs/solid-principles.md`, `docs/tradeoffs.md`, `docs/workspace-services.md`
- **Cursor rules (canonical)**: `.cursor/rules/project-core.mdc`, `.cursor/rules/rails-backend.mdc`, `.cursor/rules/react-frontend.mdc`
- **Commands**: `docs/commands.md` + root `Makefile`
- **Contributor entrypoint**: `AGENTS.md`
- **Cursor Agent playbooks**: `docs/how-to-use/` — new feature + bugfix/debug prompts (goal, outcome, references, pre-flight questions)
- **Cursor project subagents**: `.cursor/agents/new-feature.md`, `.cursor/agents/bugfix-debug.md` (YAML frontmatter per [Cursor docs](https://cursor.com/docs/agent/subagents))
- **Rails API** (`api/`): Rails 8, SQLite, `Employee` model (**salary in integer cents**), CRUD JSON under `/api/v1/employees`, stats `/api/v1/stats/by_country/:country` and `/api/v1/stats/by_title`, `EmployeeStats` services, **Minitest** (model, service, integration), **rack-cors** with `CORS_ORIGINS`
- **Bulk seed**: `bin/rails employees:seed CLEAR=1` — see `docs/tradeoffs.md` for timing
- **Frontend** (`frontend/`): Vite + React + TS + **MUI**, React Router, employees table (paginated) + CRUD dialog, insights page, **Vitest** for `money` helpers
- **Docker**: root `docker-compose.yml`, `api/Dockerfile.dev`, `frontend/Dockerfile.dev`
- **CI**: root `.github/workflows/ci.yml` (API + frontend), `.github/dependabot.yml`
- **Root** `README.md`, `DEPLOYMENT.md`

## Pending (optional / polish)

- **Hosted deploy**: real `VITE_API_BASE_URL` + API host URL; screen recording for reviewers
- **E2E**: Playwright smoke (optional)
- **Postgres**: swap SQLite for staging/production

## What to do next (if extending)

See **[docs/next-phases.md](./next-phases.md)** for a full plan covering:

1. **Phase A** — Authentication and HR roles (sessions vs JWT, `User`, policy/TDD slices).
2. **Phase B** — **B2** advanced filters + query object, **B1** CSV export (streaming, same filters), **B3** percentile stats in SQL (Postgres vs SQLite trade-offs).

## Notes / decisions log

- **Rails test framework**: **Minitest** (default generator)
- **Salary money type**: **integer `salary_cents`** (USD assumed in UI formatting only)
- **UI component library**: **MUI**
- **Data fetching**: plain `fetch` (no React Query in v1)
