# Deployment notes

This repo is set up for **demo-style** deploys: a **Rails API** (stateless, SQLite or Postgres in production) and a **static SPA** built by Vite.

## Environment

| App | Vars |
| --- | ---- |
| API | `RAILS_ENV=production`, `SECRET_KEY_BASE`, `CORS_ORIGINS` (comma-separated, no `*`) |
| SPA | `VITE_API_BASE_URL` at **build** time pointing at the public API URL |

## Build

**Frontend**

```bash
cd frontend
VITE_API_BASE_URL=https://api.example.com npm run build
```

Upload `frontend/dist/` to static hosting (S3+CloudFront, Netlify, etc.).

**API**

Use Kamal/Dockerfile in `api/` for a container deploy, or platform-specific Ruby buildpacks. Replace SQLite with a managed **PostgreSQL** for concurrent writers.

## Database

Assessment default is **SQLite** (`api/db/*.sqlite3`). For production traffic, use **PostgreSQL** and set `DATABASE_URL`.

Do **not** run `employees:seed` with `CLEAR=1` against production unless intentional.
