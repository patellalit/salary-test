# Next phases — design history and backlog

Originally a **plan** for extending the assessment baseline. **Phase A and B1 / B2 / B3 are implemented** in this repo on **SQLite** (see [PROGRESS.md](./PROGRESS.md)). The sections below retain the original design notes for context; treat **“Suggested execution order”** as historical.

**Shipped at a glance**

- **Phase A** — `User`, JWT **access + refresh** (access payload includes **`role`**), `POST /api/v1/session`, `POST /api/v1/session/refresh`, RBAC (`hr_admin` / `hr_readonly`), rack-attack on login/refresh (non-test envs), shorter access TTL in production (env).
- **B2** — `EmployeeSearch`, query params on `GET /api/v1/employees`, pagination.
- **B1** — `GET /api/v1/employees/export`, streaming CSV, same filters as index, 50k row cap.
- **B3** — Country **p50 / p75 / p90** via **`EmployeeStats::Percentiles`** (nearest-rank SQL friendly to **SQLite** — no Postgres requirement).
- **Ops** — `GET /api/v1/health`, `GET /openapi.yaml`, guidance in [monitoring.md](./monitoring.md).
- **Reference data / admin lookups** — `Department` / `EmploymentType` tables, FKs on `employees`, **`/api/v1/departments`** and **`/api/v1/employment_types`** (admin mutations), SPA **`/lookups`** guarded by JWT role.

**Future backlog** (optional): SSO/OAuth, Pundit policies, composite DB indexes after `EXPLAIN QUERY PLAN`, E2E Playwright, richer monitoring (Sentry), httpOnly refresh cookies behind one origin.

---

## Phase A — Authentication and HR roles

### Goal

Ensure only authenticated **HR-privileged** users can read salary data and mutate employees; optional read-only role (e.g. auditor) if you want separation later.

### Out of scope (unless you reopen it)

- Full SSO/OAuth (Google/Microsoft) — can be phase A2.
- Fine-grained per-field masking (requires policy layer).
- Multiple orgs/tenants — would need `organization_id` on all rows.

### Design options

| Approach | Fits this repo | Notes |
|----------|----------------|--------|
| **Session + cookie** (`rack-session`) | Good for same-site SPA behind one domain | SPA on same parent domain or proxy; CSRF tokens for mutations; simplest mental model |
| **JWT access + refresh** in `Authorization` | Good split API + SPA on different origins | Stateless API; handle expiry/rotation; store refresh securely (httpOnly cookie or secure storage) |
| **Devise** | Battle-tested | Heavier; good if you want mailer reset flows out of the box |

**Recommendation for a small HR tool:** start with **Rails session cookies** if you can align front and API origin (reverse proxy), **or** short-lived **JWT** issued by a `POST /api/v1/session` with credentials if origins stay split.

### Domain model (illustrative)

- `User`: `email`, `password_digest` (`has_secure_password`), `role` enum: `hr_admin`, `hr_readonly` (optional).
- **Authorization:** Pundit or a tiny `HrPolicy` object — keep rules in one place and test without HTTP.

### API surface (sketch)

- `POST /api/v1/session` — login → 201 + user shell (no password).
- `DELETE /api/v1/session` — logout.
- `GET /api/v1/me` — current user + role.
- Protect existing `employees` and `stats` with `before_action :authenticate_user!` and role checks (`hr_admin` for POST/PATCH/DELETE; both roles for GET if desired).

### Frontend

- Login screen (or modal); store session via cookie path or Bearer token handling.
- Axios/fetch interceptor for 401 → redirect `/login`.

### Security checklist

- No passwords in logs; bcrypt cost factor sane (Rails default).
- Rate-limit login endpoint (rack-attack optional).
- CORS tightened: only SPA origin(s), credentials if cookies cross-origin (complex — prefer proxy).

### TDD order (suggested slices)

1. **`User` model** — validations, `has_secure_password`, role enum (`test/models/user_test.rb`).
2. **`SessionController` / token issuer** — request specs for 401/201/422.
3. **Controller concern** — `authenticate!` tested via a dummy controller or scoped request tests on `/employees`.
4. **Policy/spec** — `hr_readonly` cannot DELETE (request spec proves 403).

### Migration note (historical)

The original note suggested **SQLite → PostgreSQL** when adding auth. **This project keeps SQLite** by design for the assessment and uses JWT + percentiles that work on SQLite. PostgreSQL remains an optional later swap for high-concurrency production.

---

## Phase B — CSV export, advanced filters, percentile stats in SQL

Split into three sub-tracks so you can ship incrementally without one giant PR.

### B1 — CSV export

**Goal:** HR downloads the **current filtered** employee list as CSV (respecting RBAC from phase A).

**API sketch**

- `GET /api/v1/employees/export.csv?q=…`  
  Or `Accept: text/csv` on a dedicated route to avoid conflating with JSON `index`.

**Behavior**

- **Same filters** as JSON index (see B2) — single query object builds `ActiveRecord::Relation`, CSV path **streams** rows (avoid loading 10k into one string for large orgs).
- Headers: match UI columns; salary as integer cents **or** formatted decimal — **document** to avoid float bugs.

**Rails implementation notes**

- `CSV.new` with `Enumerator` + `response.stream` or `send_data` with generated enum; set `Content-Disposition: attachment`.
- **Timeout / size cap:** optional `max_rows` (e.g. 50_000) with 413/422 if exceeded.

**TDD**

- Request spec: authenticated HR user, two employees, assert CSV lines and header row.
- Performance smoke: optional benchmark on 10k seed (record in `tradeoffs.md`).

---

### B2 — Advanced filters

**Goal:** Filter `index` (and export) by combinations such as: country, job_title (contains or exact), department, salary range (`min_cents`/`max_cents`), `joined_on` range.

**API sketch (query params, additive)**

- `country`, `job_title`, `department`, `employment_type`
- `salary_cents_gte`, `salary_cents_lte`
- `joined_on_after`, `joined_on_before` (ISO dates)

**Implementation**

- Extract **`EmployeeSearch::Query`** (or scope module) taking `params` → `Relation` — **unit test** the relation SQL or pluck counts with fixtures.
- Keep **pagination** (`page`, `per_page`) — default cap 100 unchanged.
- **Indexes:** composite indexes matching common filters, e.g. `(country, department)`, `(job_title)` — add migration after measuring `EXPLAIN QUERY PLAN` on SQLite/Postgres.

**TDD**

- Model/query object tests for edge cases (open-ended salary range, empty filter = all).
- Integration tests: param combinations return expected counts.

---

### B3 — Percentile stats in SQL

**Goal:** Extend stats (e.g. by country) with **p50 / p75 / p90** of `salary_cents` using **database-side** aggregation — no loading all salaries into Ruby for large N.

**SQLite (current dev DB)**

- No built-in `percentile_cont` like Postgres. Options:
  - **Window** functions (SQLite 3.25+) over a subquery with `ROW_NUMBER` — doable but verbose.
  - **Ordered subquery** with `LIMIT/OFFSET` — acceptable for dashboards at ~10k scale if indexed.

**PostgreSQL (recommended for this sub-feature)**

Use `percentile_cont` / `WITHIN GROUP (ORDER BY salary_cents)` in `EmployeeStats` for cleaner SQL.

**API sketch**

- Extend `GET /api/v1/stats/by_country/:country` JSON with optional `p50_cents`, `p75_cents`, `p90_cents` or nested `percentiles`.

**TDD**

- **Service specs** with known small fixtures (5 salaries → exact percentile expectations).
- **Adapter** pattern if you must support SQLite + Postgres in parallel; **prefer one DB in prod** to avoid dual logic.

---

## Dependency between phases

```mermaid
flowchart LR
  subgraph phaseA [Phase_A]
    Auth[Auth_and_roles]
  end
  subgraph phaseB [Phase_B]
    B2[Filters]
    B1[CSV_export]
    B3[SQL_percentiles]
  end
  Auth --> B1
  B2 --> B1
  B2 --> B3
```

- **CSV (B1)** should require **HR auth (phase A)** for salary downloads.
- **Filters (B2)** should land **before** CSV so export reuses **`EmployeeSearch::Query`**.
- **Percentiles (B3)** can follow once `EmployeeStats` contract is stable. **Implemented on SQLite** without Postgres-only `percentile_cont`.

---

## Suggested execution order (historical — already done in this repo)

1. Phase A (auth + HR roles) — **done**
2. B2 (filters + query object + indexes) — **done** (`EmployeeSearch`; extra indexes still optional)
3. B1 (CSV using the same relation as `index`) — **done**
4. B3 (percentiles) — **done** on SQLite via ordered subqueries

Update [PROGRESS.md](./PROGRESS.md) when you add new slices beyond this list.
