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

## Pending (high level)

- **Scaffold services**
  - Rails API in `api/`
  - React/Vite app in `frontend/`
  - SQLite DB under `api/db/`
  - Optional: root `docker-compose.yml` + Dockerfiles
- **Backend features (TDD)**
  - Employee CRUD (JSON API)
  - Salary insights endpoints (country stats, title-in-country stats, + 1–2 HR-friendly extras)
  - Fast seed for 10,000 employees (bulk insert)
- **Frontend features (TDD)**
  - Employee list (paginated) + add/edit/delete flows
  - Insights dashboard (filters: country, job title; display min/max/avg/count and extras)
- **DevOps**
  - GitHub Actions: lint + test
  - Deployment notes + deployed URL + video demo link

## What to do next (recommended order, TDD-first)

### 1) Scaffold the monorepo services

- **Rails**: generate `api/` as API-only Rails app (SQLite)
- **React**: generate `frontend/` via Vite React TS template
- Update `docs/commands.md` only if paths differ from `api/` + `frontend/` (currently aligned)

### 2) Choose two small defaults (write down in README later)

- **Test framework**: RSpec vs Minitest for Rails (pick one, stick to it)
- **Money convention**: integer cents vs `BigDecimal` decimal column (document and enforce)

### 3) Backend slices (each slice = failing test → pass → refactor)

- **Employee model validations** + DB constraints + indexes
- **CRUD request specs** for `index/show/create/update/delete`
  - Pagination on `index`
  - Validation errors return 422 with stable JSON error shape
- **Stats service/query object specs** → endpoints
  - By country: min/max/avg/count (optionally median/p75)
  - By title in country: avg/count
- **Seed task**: batched bulk insert; measure runtime; record in `docs/tradeoffs.md`

### 4) Frontend slices

- API client + typed DTOs (keep shapes aligned to request specs)
- Employee list + CRUD dialogs/forms
- Insights page with filters and summary cards/table

### 5) CI + Docker + deploy artifacts

- GitHub Actions workflow (Ruby + Node)
- Dockerfiles + root Compose (optional but recommended)
- `DEPLOYMENT.md` + deployed URL + video demo link

## Notes / decisions log (append as you go)

- Rails test framework:
- Salary money type:
- UI component library:
- Data fetching library (TanStack Query / SWR / plain fetch):

