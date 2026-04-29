# Commands

Conventions: **API** lives in [`api/`](../api/); **frontend** in [`frontend/`](../frontend/). Run all examples from the **repository root** unless noted.

## Prerequisites

| Tool | Notes |
| ---- | ----- |
| Ruby | Version in `api/.ruby-version` after Rails is generated |
| Bundler | `gem install bundler` |
| Node.js | LTS; exact version in `frontend/package.json` (`engines`) or `.nvmrc` when added |
| Docker Desktop | Optional — for Compose |

## Cursor / editor

| Action | Command |
| ------ | ------- |
| Reload rules after editing `.cursor/rules/*.mdc` | No command — Cursor picks up project rules automatically; restart chat if needed |

## API (Rails) — from repo root

Requires `api/` (Rails app). Adjust if you use a different path.

```bash
cd api

bundle install
bin/rails db:prepare
bin/rails db:seed          # when seed task exists

# Tests (pick one — project will use Minitest or RSpec)
bin/rails test
# or: bundle exec rspec

# Server (default port 3000)
bin/rails server -b 0.0.0.0 -p 3000
```

### API environment (examples)

| Variable | Purpose |
| -------- | ------- |
| `RAILS_ENV` | `development`, `test`, `production` |
| `PORT` | Override listen port if supported by `bin/rails server` / Puma |

## Frontend (Vite + React) — from repo root

Requires `frontend/`.

```bash
cd frontend

npm install
npm run dev              # Vite dev server (often http://localhost:5173)
npm run build
npm run test             # Vitest — when configured
npm run lint             # when configured
```

### Frontend environment

| Variable | Purpose |
| -------- | ------- |
| `VITE_API_BASE_URL` | Base URL for Rails API (e.g. `http://localhost:3000`) |

Create `frontend/.env.development` locally (not committed with secrets):

```bash
echo 'VITE_API_BASE_URL=http://localhost:3000' > frontend/.env.development
```

## Parallel dev (two terminals)

Terminal 1 — API:

```bash
cd api && bin/rails server -b 0.0.0.0 -p 3000
```

Terminal 2 — frontend:

```bash
cd frontend && npm run dev
```

## Docker Compose

When `docker-compose.yml` exists at repo root:

```bash
docker compose up --build
```

Typical URLs (see Compose file): API `http://localhost:3000`, Vite `http://localhost:5173`.

## Seed (10,000 employees)

```bash
cd api
bin/rails db:seed
# or project-specific: bin/rails employees:seed
```

Record typical runtime in [tradeoffs.md](./tradeoffs.md) after the optimized seed exists.

## Makefile shortcuts (optional)

From repo root, if [`Makefile`](../Makefile) is present:

```bash
make help
```

## CI

GitHub Actions (when added): lint + test on push/PR. Document deploy secrets in `README.md` or `DEPLOYMENT.md`, not in this file.
