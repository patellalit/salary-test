# Development setup

Step-by-step instructions to run the **Rails API** (`api/`) and **React + Vite** app (`frontend/`) on your machine. Default API port is **3500**; Vite is **5173**.

## Prerequisites

- **Ruby** — version in `api/.ruby-version` (3.3.x recommended)
- **Bundler** — `gem install bundler`
- **Node.js** — LTS (see `frontend/package.json` `engines` if present)
- **Docker Desktop** (optional) — for Compose-based workflow

---

## Path A: Run on the host (no Docker)

### 1. API (Rails)

From the **repository root**:

```bash
cd api
bundle install
bin/rails db:prepare
bin/rails db:seed
```

`db:seed` creates the demo HR users used to log in (see [Login accounts](#login-accounts) below).

Optional — load ~10k sample employees (clears existing employees when `CLEAR=1`):

```bash
bin/rails employees:seed CLEAR=1
```

Start the API (listens on **0.0.0.0:3500**):

```bash
bin/rails server -b 0.0.0.0 -p 3500
```

Or from the repo root:

```bash
make api-server
```

Leave this terminal running.

### 2. Frontend (Vite)

Open a **second** terminal, repository root:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

`frontend/.env.example` sets `VITE_API_BASE_URL=http://localhost:3500`. Adjust if your API uses another host or port.

### 3. Open the app

| What | URL |
| ---- | --- |
| SPA (login + UI) | http://localhost:5173 |
| API (health via any JSON route you use) | http://localhost:3500 |

Sign in at `/login` using an account from [Login accounts](#login-accounts).

**HR admin SPA extras:** after login as `hr@example.com`, use **Lists** in the top bar to manage **departments** and **employment types** (used as dropdowns on the Employees screen). Country fields use a full **ISO country** picker; date fields use **date pickers**.

### 4. Useful host commands (from repo root)

| Step | Command |
| ---- | ------- |
| Install API gems | `make api-bundle` |
| Migrate / create DB | `make api-db` |
| Run API tests | `make api-test` |
| Install frontend deps | `make frontend-install` |
| Vite dev server | `make frontend-dev` |

---

## Path B: Docker Compose

From the **repository root** (where `docker-compose.yml` lies).

The **web** service uses a named volume for `node_modules`. The container runs **`npm install` on each start** so new dependencies (e.g. `@mui/x-date-pickers`) are always applied. If Vite still cannot resolve a package, run **`make rebuild`** or `docker compose run --rm web npm install`, then `docker compose up -d`.

### 1. Start API + web containers

```bash
make up
```

Or:

```bash
docker compose up -d --build
```

The **api** service runs `db:prepare` and the Rails server on port **3500**. It does **not** run `db:seed` automatically; run seeds once (next step).

### 2. Seed demo users (required for login)

```bash
docker compose exec api bin/rails db:seed
```

Optional sample employees:

```bash
docker compose exec api bin/rails employees:seed CLEAR=1
```

### 3. Open the app

| What | URL |
| ---- | --- |
| SPA | http://localhost:5173 |
| API | http://localhost:3500 |

The **web** service sets `VITE_API_BASE_URL=http://localhost:3500` so the browser calls the API on the host (your machine), not inside the container network.

### 4. Compose helpers (`Makefile`)

| Step | Command |
| ---- | ------- |
| Start (detached, build if needed) | `make up` |
| Stop containers | `make down` |
| Recreate containers (same images) | `make recreate` |
| Rebuild images from scratch, then up | `make rebuild` |
| Follow logs | `make logs` |
| Service status | `make ps` |

---

## Login accounts

These are created by **`bin/rails db:seed`** (see `api/db/seeds.rb`). **Use only in development** — change or remove for any real deployment.

| Email | Password | Role |
| ----- | -------- | ---- |
| `hr@example.com` | `password` | **HR admin** — can create, update, and delete employees |
| `viewer@example.com` | `password` | **HR readonly** — can list, filter, export CSV, and view insights; cannot mutate employees |

The SPA login page posts to the API and stores a JWT in `localStorage` for subsequent requests.

---

## Verify tests (optional)

```bash
cd api && bin/rails test
cd frontend && npm run test
```

From repo root: `make test` runs API tests only (see `Makefile`).

---

## Common issues

- **CORS errors** — Development allows `http://localhost:5173` and `http://127.0.0.1:5173` (see `docker-compose.yml` `CORS_ORIGINS` for Compose). For host-only Rails, check `api/config/initializers/cors.rb` if you change the Vite origin.
- **401 after login** — Confirm `VITE_API_BASE_URL` matches where Rails is actually running (including port **3500**). The API returns **access** + **refresh** JWTs; the SPA stores both and refreshes automatically on expired access tokens.
- **429 on login** — **rack-attack** rate-limits `POST /api/v1/session` by IP in non-test environments. Wait a minute or set `DISABLE_RACK_ATTACK=true` locally only if you hit limits while developing (do not use in production).
- **Port already in use** — Another process may be using **3500** or **5173**. Free the port or change the Rails port / Vite port and update `.env` accordingly.

---

## API contract and health URLs

| Resource | URL (local) |
| -------- | ------------- |
| OpenAPI 3 YAML | http://localhost:3500/openapi.yaml |
| Health (with DB ping) | http://localhost:3500/api/v1/health |
| Rails liveness | http://localhost:3500/up |

See [monitoring.md](./monitoring.md) for JWT TTL env vars (`JWT_ACCESS_TTL_SECONDS`, etc.) used in production.

---

## Related docs

- [commands.md](./commands.md) — command reference and env vars  
- [monitoring.md](./monitoring.md) — health checks, JWT env, observability hints  
- [README.md](../README.md) — short quick start  
- [workspace-services.md](./workspace-services.md) — layout and Compose reference  
