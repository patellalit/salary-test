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

# Server (default port 3500 — was 3000; often busy)
bin/rails server -b 0.0.0.0 -p 3500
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
| `VITE_API_BASE_URL` | Base URL for Rails API (e.g. `http://localhost:3500`) |

Create `frontend/.env.development` locally (not committed with secrets):

```bash
echo 'VITE_API_BASE_URL=http://localhost:3500' > frontend/.env.development
```

## Parallel dev (two terminals)

Terminal 1 — API:

```bash
cd api && bin/rails server -b 0.0.0.0 -p 3500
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

Typical URLs (see Compose file): API `http://localhost:3500`, Vite `http://localhost:5173`.

After adding or upgrading **npm** packages, **`web`** installs them on startup (named volume on `node_modules`). If Vite cannot resolve a module, run **`make rebuild`** from the repo root, or **`docker compose run --rm web npm install`**, then **`docker compose up -d`** — see [development-setup.md](./development-setup.md).

```bash
make rebuild    # rebuild images, npm install into web volume, recreate containers
make up
make recreate   # recreate containers without image rebuild
```

## Seed (10,000 employees)

```bash
cd api
bin/rails employees:seed CLEAR=1
```

`CLEAR=1` runs `Employee.delete_all` before bulk insert. See [tradeoffs.md](./tradeoffs.md) for sample timings.

## Makefile shortcuts (optional)

From repo root, if [`Makefile`](../Makefile) is present:

```bash
make help
```

## CI

GitHub Actions (when added): lint + test on push/PR. Document deploy secrets in `README.md` or `DEPLOYMENT.md`, not in this file.
