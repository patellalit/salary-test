# Deployment notes

This repo is set up for **demo-style** deploys: a **Rails API** (stateless, SQLite or Postgres in production) and a **static SPA** built by Vite.

## Environment

| App | Vars |
| --- | ---- |
| API | `RAILS_ENV=production`, `SECRET_KEY_BASE`, `CORS_ORIGINS` (comma-separated, no `*`), optional `JWT_ACCESS_TTL_SECONDS` (default **900** in production), `JWT_REFRESH_TTL_SECONDS`, `DISABLE_RACK_ATTACK` (do **not** set in prod unless you know why) |
| SPA | `VITE_API_BASE_URL` at **build** time pointing at the public API URL |

## Build

**Frontend**

```bash
cd frontend
VITE_API_BASE_URL=https://api.example.com npm run build
```

Upload `frontend/dist/` to static hosting (S3+CloudFront, Netlify, etc.).

**API**

Use Kamal/Dockerfile in `api/` for a container deploy, or platform-specific Ruby buildpacks.

**Health / contract**: probes can use **`GET /up`** (Rails) or **`GET /api/v1/health`** (includes SQLite ping). **`GET /openapi.yaml`** ships the machine-readable API spec.

## Database

This project is intentionally **SQLite** for the assessment (`api/db/*.sqlite3`). You may keep SQLite for modest traffic or migrate to **PostgreSQL** later with `DATABASE_URL` — not required for the current percentile and auth design.

Do **not** run `employees:seed` with `CLEAR=1` against production unless intentional.
