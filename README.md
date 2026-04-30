# Salary management (assessment)

HR-focused **Rails 8 API** (`api/`) + **React / Vite** SPA (`frontend/`). Salary amounts are stored as **integer cents** (`salary_cents`) — no floats for money.

## Quick start (Docker — default)

Requires **Docker Desktop**. From the **repository root**:

```bash
make up
make help          # see all targets
```

- SPA: http://localhost:5173 — API: http://localhost:3500  

Optional bulk employees (destructive wipe of employee rows):

```bash
make api-seed-employees-clear
```

Full DB wipe + lookups + bulk seed:

```bash
make api-db-reset-seed
```

Copy `frontend/.env.example` → `frontend/.env.development` if you need overrides; Compose already sets `VITE_API_BASE_URL` for **web**.

## Tests

From repo root:

```bash
make test
```

## Docker / Make reference

[`docs/commands.md`](docs/commands.md) — Compose and `Makefile` conventions (all project commands run **inside** containers).

API contract: `GET http://localhost:3500/openapi.yaml` — health (with DB ping): `GET /api/v1/health` (see `docs/monitoring.md`).

## Docs

- [docs/README.md](docs/README.md) — documentation index  
- [docs/PROGRESS.md](docs/PROGRESS.md) — status  
- [AGENTS.md](AGENTS.md) — contributor / Cursor notes  

## Subagent prompts (Cursor)

- **New feature**: invoke `/new-feature` or follow [docs/how-to-use/new-feature.md](docs/how-to-use/new-feature.md)  
- **Bugfix**: invoke `/bugfix-debug` or follow [docs/how-to-use/bugfix-debug.md](docs/how-to-use/bugfix-debug.md)  
