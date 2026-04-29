# Workspace services layout

This document defines how **frontend**, **backend (API)**, and **database** map to directories and Docker Compose. Use it when scaffolding; after plan mode is off, generate real files from here.

## Mental model

| Concern | In this repo | Notes |
| -------- | ------------- | ----- |
| **Frontend** | `frontend/` | React + Vite + TypeScript SPA |
| **Backend + API** | `api/` | Single **Rails API-only** app — the HTTP API *is* the backend (no separate “backend” process unless you later extract a gem) |
| **Database** | SQLite file under `api/db/` | Default for the assessment; optional Compose service for PostgreSQL later |

## Directory tree (target)

```text
salary-test/
├── api/                      # Rails 7/8 API-only
│   ├── app/
│   ├── config/
│   ├── db/                   # development.sqlite3, schema, migrate
│   ├── spec/ or test/       # TDD
│   ├── Dockerfile
│   └── Gemfile
├── frontend/                 # Vite + React + TS
│   ├── src/
│   ├── Dockerfile           # optional: dev or nginx static
│   └── package.json
├── docs/
├── docker-compose.yml        # orchestrates api + web (+ optional db)
└── AGENTS.md
```

## Docker Compose (reference — copy to repo root when implementing)

```yaml
services:
  api:
    build:
      context: ./api
      dockerfile: Dockerfile
    command: ./bin/rails server -b 0.0.0.0 -p 3000
    volumes:
      - ./api:/rails
      - api_bundle:/usr/local/bundle
      - api_sqlite:/rails/db  # persist SQLite in dev if desired
    ports:
      - "3000:3000"
    environment:
      RAILS_ENV: development
    stdin_open: true
    tty: true

  web:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    command: npm run dev -- --host 0.0.0.0
    volumes:
      - ./frontend:/app
      - web_node_modules:/app/node_modules
    ports:
      - "5173:5173"
    environment:
      VITE_API_BASE_URL: http://localhost:3000

volumes:
  api_bundle:
  api_sqlite:
  web_node_modules:
```

Adjust `Dockerfile` paths and env to match your final Rails/Vite setup. For SQLite, either mount `api/db` or keep DB on the bind-mounted folder (simpler for local).

## Scaffold commands (run from repo root after Agent mode / `go`)

**API (Rails):**

```bash
rails new api --api --database=sqlite3 --skip-bundle
cd api && bundle install
```

Then: CORS (`rack-cors`), `Employee` model, routes under `/api/v1/`, etc. (TDD order per `docs/tdd-workflow.md`).

**Frontend:**

```bash
npm create vite@latest frontend -- --template react-ts
cd frontend && npm install
```

**Database:** `bin/rails db:prepare` inside `api/` (creates SQLite).

## Why one folder for “backend” and “API”

Rails API-only already separates **web UI** (in `frontend/`) from **HTTP JSON** (in `api/`). A second backend service would only be justified for extracted workers or another language — out of scope for the minimal assessment.

## Updating `docs/commands.md`

After scaffold exists, replace placeholders with real `make`/`bin/dev`/`docker compose` commands pointing at `api/` and `frontend/`.
