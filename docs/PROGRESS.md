# Progress

This file tracks what’s done, what’s pending, and the next implementation steps.

## Done

- **Docs baseline**: architecture, TDD workflow, SOLID guidance, trade-offs, workspace layout.
  - `docs/README.md`, `docs/architecture.md`, `docs/tdd-workflow.md`, `docs/solid-principles.md`, `docs/tradeoffs.md`, `docs/workspace-services.md`
- **Development setup**: **[docs/development-setup.md](./development-setup.md)** — Docker Compose steps, demo **login accounts**, `make up` / `down` / `recreate` / `rebuild`
- **Cursor rules (canonical)**: `.cursor/rules/project-core.mdc`, `.cursor/rules/rails-backend.mdc`, `.cursor/rules/react-frontend.mdc`, `.cursor/rules/docker-workflow.mdc` (**Docker-only commands**)
- **Commands**: `docs/commands.md` + root `Makefile` (**all tasks run in containers**)
- **Contributor entrypoint**: `AGENTS.md`
- **Cursor Agent playbooks**: `docs/how-to-use/` — new feature + bugfix/debug prompts
- **Cursor project subagents**: `.cursor/agents/new-feature.md`, `.cursor/agents/bugfix-debug.md`
- **Rails API** (`api/`): Rails 8, **SQLite**, `Employee` model (**integer `salary_cents`**), **Minitest** (model, service, integration), **rack-cors** with `CORS_ORIGINS`
- **Auth (Phase A + hardening)**:
  - `User` (`email`, `password_digest`, roles `hr_admin` / `hr_readonly`), bcrypt + **JWT** (`JwtIssuer`, HS256) with **`typ`** `access` / `refresh`
  - **`POST /api/v1/session/refresh`** — rotate tokens; SPA retries 401 via refresh
  - **Access TTL**: **900s default in production**, **86400s in dev/test** unless `JWT_ACCESS_TTL_SECONDS` is set (`JWT_REFRESH_TTL_SECONDS` defaults to 7d)
  - **`rack-attack`** — throttle login (`POST /api/v1/session`) and refresh by IP (`DISABLE_RACK_ATTACK` to bypass locally only)
  - `POST/GET/DELETE /api/v1/session` (singular `resource :session`); JWT access payload includes **`role`** (SPA uses it for **`AdminRoute`** / Lists — users may need to **sign in again** after this change)
  - `ApiAuthenticatable` — Bearer **access** token, `require_hr_admin!` on employee mutations; readonly can list / show / **export**
  - Demo users in `db/seeds.rb` (see development-setup doc)
- **Employees API**: paginated `index`, filters via **`EmployeeSearch`** (country, job title, **department / employment_type via FK**, salary range, joined date range), **`GET /api/v1/employees/export`** streaming CSV (cap 50k rows)
- **Reference data (admin)**:
  - **`Department`** / **`EmploymentType`** models; **`employees.department_id` / `employment_type_id`** (FKs). Migration **`20260430140000_*`** creates tables, **backfills** from legacy string columns, then drops those strings.
  - **`/api/v1/departments`** and **`/api/v1/employment_types`** — `index/create/update/destroy`; **`hr_admin`** only for mutations (**403** otherwise). Integration tests cover auth and payloads.
- **Stats**: `by_country` / `by_title`; **country percentiles** (**p50 / p75 / p90**) via **`EmployeeStats::Percentiles`** (nearest-rank, **SQLite**-compatible queries — no Postgres requirement)
- **Stats (historical reporting)**: `GET /api/v1/stats/joins_timeseries` — monthly hires + avg salary for hires with date range + filters (country/department/employment_type)
- **Bulk seed**: `employees:seed` task inserts **all employee columns** (incl `joined_on`, `department_id`, `employment_type_id`) with a date distribution suitable for charts
- **Frontend** (`frontend/`): Vite + React + TS + **MUI**, React Router
  - **Login** (`/login`), JWT in `localStorage`, **protected routes**, 401 → sign out + redirect; **`jwt`** helper reads **`role`** from the access token for **`AdminRoute`**
  - **Lists / lookups** (`/lookups`): admins only (`hr_admin`) — CRUD UI for **departments** and **employment types**
  - Employees: table, CRUD dialog, **filters** (incl. **`@mui/x-date-pickers`** + **ISO country dropdown**), **Export CSV**, pagination
- Insights: country + title stats, **percentile display** for country, plus **report dashboard** with date range + filters and **historical charts** (hires + avg salary)
  - **Shared theme** (`theme.ts`), **Vitest** for `money` helpers
- **Docker**: root `docker-compose.yml` (`api` **:3500**, `web` **:5173**), `api/Dockerfile.dev`, `frontend/Dockerfile.dev`
  - **`web`** mounts a named volume on **`node_modules`**; container command runs **`npm install`** before **`npm run dev`**. **`make rebuild`** repopulates that volume after a clean image build — see [development-setup](./development-setup.md).
- **Docs / contract / ops**: canonical spec at **`api/docs/openapi.yaml`** served as **`GET /openapi.yaml`**, **[docs/monitoring.md](./monitoring.md)** (`GET /api/v1/health` with SQLite probe), **[docs/next-phases.md](./next-phases.md)** updated for **SQLite-first** delivery
- **SPA UI**: **Inter** typography, teal/indigo **theme** (see `frontend/src/theme.ts`), refined login + shell + Employees / Insights / **Lookups** layouts
- **CI**: `.github/workflows/ci.yml` (API + frontend), `.github/dependabot.yml`
- **Root** `README.md`, `DEPLOYMENT.md` (Docker-first README)

## Pending (optional / polish)

- **Hosted deploy**: real `VITE_API_BASE_URL` + API host URL; screen recording for reviewers
- **E2E**: Playwright smoke (optional)
- **readonly UX**: hide Add/Edit/Delete in SPA when JWT role is `hr_readonly` (API already returns 403)
- **Postgres**: optional swap later; **this assessment stays on SQLite**
- **Docs alignment**: update any remaining docs that still show host commands (e.g. `docs/development-setup.md`, `docs/workspace-services.md`, `DEPLOYMENT.md`) to point to `make` / `docker compose` only
- **OpenAPI**: add `stats/joins_timeseries` to `api/docs/openapi.yaml` (contract completeness)
- **Frontend perf**: optional code-splitting for Recharts-heavy Insights chunk (Vite warns on bundle size)

## What to do next (if extending)

1. Hosted deploy + reviewer recording if required.
2. E2E or role-aware UI tweaks.
3. Update OpenAPI + remaining docs to be fully Docker-first.
4. External APM (Sentry, etc.) wired via env — see monitoring doc.

## Notes / decisions log

- **Rails test framework**: **Minitest** (default generator)
- **Salary money type**: **integer `salary_cents`** (USD assumed in UI formatting only)
- **UI component library**: **MUI**
- **Data fetching**: plain `fetch` + small API modules (no React Query in v1)
- **API port**: **3500** by default (3000 often occupied locally) — Puma `ENV["PORT"]`, Compose, and `VITE_API_BASE_URL` aligned
- **Auth transport**: **JWT Bearer** access token + rotated **refresh** on split origins (Vite + API)
- **Percentiles**: **SQLite** nearest-rank implementation; Postgres `percentile_cont` optional if DB changes
- **JWT claims**: access token includes **`role`** for client-side admin navigation; refresh re-issues access with current role
