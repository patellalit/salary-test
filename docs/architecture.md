# Architecture

## Context

- **Persona**: HR Manager — manage employees and view salary insights.
- **Scale**: ~10,000 employees; seed script run repeatedly → **bulk insert**, minimal callbacks, measured runtime.
- **Split**: **Rails API-only** (JSON) + **React SPA** (Vite + TypeScript). CORS restricted to known origins.

## High-level diagram

```mermaid
flowchart LR
  subgraph client [Browser]
    SPA[React_Vite_TS]
  end
  subgraph api [Rails_API]
    EC[EmployeesController]
    SC[StatsController_or_Service]
    EM[Employee]
  end
  subgraph data [(SQLite)]
    T[(employees)]
  end
  SPA -->|REST_JSON| EC
  SPA -->|REST_JSON| SC
  EC --> EM
  SC --> EM
  EM --> T
```

## Employee domain (initial)

| Field | Notes |
| ----- | ----- |
| `full_name` | From seed: `first_names.txt` + `last_names.txt` |
| `job_title` | Required; used in title × country stats |
| `country` | Prefer ISO-3166 alpha-2 normalization |
| `salary` | Integer cents or decimal with explicit convention — document in README |
| Extras (recommended) | `email` (unique), `department`, `employment_type`, `currency`, `joined_on` |

Indexes: `country`, composite `(country, job_title)` for insight queries.

## API surface (illustrative)

- `GET/POST /api/v1/employees` — index (paginated), create
- `GET/PATCH/DELETE /api/v1/employees/:id` — show, update, destroy
- `GET /api/v1/stats/by_country/:country` — min, max, avg, count (+ optional median/p75)
- `GET /api/v1/stats/by_title?country=&job_title=` — avg, count

Exact paths and JSON shapes are finalized alongside request specs (TDD).

## Frontend

- Pages: employee list + CRUD, insights dashboard (filters by country / job title).
- Client talks only to Rails API via configured base URL; no business rules duplicated for server-authoritative validation.

## Deployment (summary)

- **Dev**: optional Docker Compose — `api` (Rails), `web` (Vite).
- **Prod**: API + static assets (two services or CDN + API); env-based API URL at build time for SPA.

See [tradeoffs.md](./tradeoffs.md) for SQLite vs Postgres and scaling notes.
