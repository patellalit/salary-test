# Salary management (assessment)

HR-focused **Rails 8 API** (`api/`) + **React / Vite** SPA (`frontend/`). Salary amounts are stored as **integer cents** (`salary_cents`) — no floats for money.

## Quick start (host)

**API** (Ruby 3.3+ recommended; or use Docker below):

```bash
cd api
bundle install
bin/rails db:prepare
bin/rails employees:seed CLEAR=1   # optional: 10k rows; see api/lib/tasks/employees.rake
bin/rails server -b 0.0.0.0 -p 3500
```

**Frontend**:

```bash
cd frontend
cp .env.example .env.development   # set VITE_API_BASE_URL if needed
npm install
npm run dev
```

Open http://localhost:5173 — API at http://localhost:3500.

API contract: `GET http://localhost:3500/openapi.yaml` — health (with DB ping): `GET /api/v1/health` (see `docs/monitoring.md`).

## Docker Compose

```bash
docker compose up --build
```

Then seed inside the API container when ready:

```bash
docker compose exec api bin/rails employees:seed CLEAR=1
```

## Tests

```bash
cd api && bin/rails test
cd frontend && npm run test
```

## Docs

- [docs/README.md](docs/README.md) — documentation index  
- [docs/PROGRESS.md](docs/PROGRESS.md) — status  
- [AGENTS.md](AGENTS.md) — contributor / Cursor notes  

## Subagent prompts (Cursor)

- **New feature**: invoke `/new-feature` or follow [docs/how-to-use/new-feature.md](docs/how-to-use/new-feature.md)  
- **Bugfix**: invoke `/bugfix-debug` or follow [docs/how-to-use/bugfix-debug.md](docs/how-to-use/bugfix-debug.md)  
