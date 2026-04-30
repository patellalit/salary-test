# Commands

**Convention:** run **Rails** and **Node/Vite** work **inside Docker Compose** from the repo root. Use **`make`** targets (they wrap `docker compose`); do not rely on host Ruby or Node for this project.

Conventions: **API** in [`api/`](../api/); **frontend** in [`frontend/`](../frontend/).

## Prerequisites

| Tool | Notes |
| ---- | ----- |
| **Docker Desktop** | Required for local dev |
| Makefile | macOS/Linux — use `make` from repo root |

Host Ruby/Node are optional (e.g. editor integrations only).

## Quick start

```bash
make up
```

- API: `http://localhost:3500`
- Vite: `http://localhost:5173`

See `make help` for all targets.

## Makefile (primary)

From the **repository root**:

| Make target | What it runs (in container) |
| ----------- | ------------------------- |
| `make up` | `docker compose up -d --build` (api + web) |
| `make down` | stop stack |
| `make api-bundle` | `bundle install` in **api** |
| `make api-db` | `bin/rails db:prepare` |
| `make api-db-reset-seed` | `db:reset` + `employees:seed` (destructive) |
| `make api-seed-employees` | `employees:seed` |
| `make api-seed-employees-clear` | `CLEAR=1 employees:seed` |
| `make api-test` | `db:test:prepare` + `bin/rails test` |
| `make api-console` | `bin/rails console` |
| `make api-server` | foreground `docker compose up api` |
| `make frontend-install` | `npm install` in **web** |
| `make frontend-dev` | foreground `docker compose up web` |
| `make frontend-test` | `npm run test` |
| `make frontend-build` | `npm run build` |
| `make frontend-lint` | `npm run lint` |
| `make test` | `api-test` + `frontend-test` |
| `make rebuild` | rebuild images, web `npm install`, recreate |

## Raw Docker Compose (when not using Make)

One-off API task:

```bash
docker compose run --rm api bin/rails db:version
```

One-off frontend task:

```bash
docker compose run --rm web npm run build
```

Start stack:

```bash
docker compose up -d --build
```

After dependency changes, prefer `make rebuild` or `make frontend-install` / `make api-bundle` as appropriate.

## Environment

| Context | Notes |
| ------- | ----- |
| API | `RAILS_ENV` defaults from `docker-compose.yml` (usually `development`) |
| Test | `make api-test` sets `RAILS_ENV=test` inside the container |
| SPA → API | Compose sets `VITE_API_BASE_URL` for **web**; local override: `frontend/.env` / `.env.development` (see `docker-compose.yml`) |

## Parallel dev (two terminals)

Terminal 1 — API only (foreground):

```bash
make api-server
```

Terminal 2 — Vite only (foreground):

```bash
make frontend-dev
```

Or one detached stack: `make up`.

## CI

CI may use the same images and `docker compose run` / `make api-test` patterns. Document any CI-specific overrides in the pipeline config, not duplicated here.
