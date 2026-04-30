# Progress

This file tracks what’s done, what’s pending, and the next implementation steps.

## Done

- **Docs baseline**: architecture, TDD workflow, SOLID guidance, trade-offs, workspace layout.
  - `docs/README.md`, `docs/architecture.md`, `docs/tdd-workflow.md`, `docs/solid-principles.md`, `docs/tradeoffs.md`, `docs/workspace-services.md`
- **Development setup**: **[docs/development-setup.md](./development-setup.md)** — host + Docker Compose steps, demo **login accounts**, `make up` / `down` / `recreate` / `rebuild`
- **Cursor rules (canonical)**: `.cursor/rules/project-core.mdc`, `.cursor/rules/rails-backend.mdc`, `.cursor/rules/react-frontend.mdc`
- **Commands**: `docs/commands.md` + root `Makefile` (API, frontend, Compose)
- **Contributor entrypoint**: `AGENTS.md`
- **Cursor Agent playbooks**: `docs/how-to-use/` — new feature + bugfix/debug prompts
- **Cursor project subagents**: `.cursor/agents/new-feature.md`, `.cursor/agents/bugfix-debug.md`
- **Rails API** (`api/`): Rails 8, **SQLite**, `Employee` model (**integer `salary_cents`**), **Minitest** (model, service, integration), **rack-cors** with `CORS_ORIGINS`
- **Auth (Phase A)**:
  - `User` (`email`, `password_digest`, roles `hr_admin` / `hr_readonly`), bcrypt + **JWT** (`JwtIssuer`, HS256)
  - `POST/GET/DELETE /api/v1/session` (singular `resource :session`)
  - `ApiAuthenticatable` — Bearer token, `require_hr_admin!` on employee mutations; readonly can list / show / **export**
  - Demo users in `db/seeds.rb` (see development-setup doc)
- **Employees API**: paginated `index`, filters via **`EmployeeSearch`** (country, job title, department, employment type, salary range, joined date range), **`GET /api/v1/employees/export`** streaming CSV (cap 50k rows)
- **Stats**: `by_country` / `by_title`; **country percentiles** (**p50 / p75 / p90**) via **`EmployeeStats::Percentiles`** (nearest-rank, **SQLite**-compatible queries — no Postgres requirement)
- **Bulk seed**: `bin/rails employees:seed CLEAR=1` — see `docs/tradeoffs.md` for timing
- **Frontend** (`frontend/`): Vite + React + TS + **MUI**, React Router
  - **Login** (`/login`), JWT in `localStorage`, **protected routes**, 401 → sign out + redirect
  - Employees: table, CRUD dialog, **filters**, **Export CSV**, pagination
  - Insights: country + title stats, **percentile display** for country
  - **Vitest** for `money` helpers
- **Docker**: root `docker-compose.yml` (`api` **:3500**, `web` **:5173**), `api/Dockerfile.dev`, `frontend/Dockerfile.dev`
- **CI**: `.github/workflows/ci.yml` (API + frontend), `.github/dependabot.yml`
- **Root** `README.md`, `DEPLOYMENT.md`

## Pending (optional / polish)

- **Hosted deploy**: real `VITE_API_BASE_URL` + API host URL; screen recording for reviewers
- **E2E**: Playwright smoke (optional)
- **Auth hardening**: JWT refresh, rate-limited login (`rack-attack`), shorter token TTL in production
- **Postgres**: optional swap for staging/production (SQLite kept for local / assessment)
- **README / next-phases alignment**: `docs/next-phases.md` still describes the plan; several sections are **implemented** — treat as historical design + future backlog unless refreshed

## What to do next (if extending)

1. Refresh **[docs/next-phases.md](./next-phases.md)** to mark delivered items and list only remaining ideas (SSO, Pundit, React Query, etc.).
2. Ship **E2E** or **production config** if the assessment requires it.
3. Incremental improvements: readonly UX (hide admin actions), API docs (OpenAPI), monitoring.

## Notes / decisions log

- **Rails test framework**: **Minitest** (default generator)
- **Salary money type**: **integer `salary_cents`** (USD assumed in UI formatting only)
- **UI component library**: **MUI**
- **Data fetching**: plain `fetch` + small API modules (no React Query in v1)
- **API port**: **3500** by default (3000 often occupied locally) — Puma `ENV["PORT"]`, Compose, and `VITE_API_BASE_URL` aligned
- **Auth transport**: **JWT Bearer** (split origins: Vite + API)
- **Percentiles**: implemented for **SQLite**; Postgres `percentile_cont` deferred until a DB swap
