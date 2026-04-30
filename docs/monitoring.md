# Monitoring and operations

This Rails API is intentionally small. Use the following surfaces for health checks, metrics, and troubleshooting.

## HTTP checks

| Endpoint | Purpose |
| -------- | ------- |
| `GET /up` | Rails default **liveness** (no DB). Use with load balancers for process-up checks. |
| `GET /api/v1/health` | **Readiness-style** check: verifies the app can run a simple **SQLite** query. Returns JSON with `ok`, `database: sqlite3`, `rails_env`, timestamp. **503** if the DB is broken. |
| `GET /openapi.yaml` | **OpenAPI 3** document (contract for clients and reviewers). |

Configure your monitor (e.g. UptimeRobot, Render health path, k8s probes) to hit `/up` for liveness and `/api/v1/health` when you need DB confirmation.

## Logs

- Rails logs request lines with status and duration (default). In production, ship `log/production.log` or stdout to your log aggregator (Datadog, Grafana Loki, CloudWatch, etc.).
- **No secrets** in logs: avoid logging `Authorization` headers or token bodies (current app does not log them by default).

## Optional next steps (not in-repo)

- **APM / errors**: Sentry, Scout, or Skylight — add the gem and `SENTRY_DSN`-style env vars.
- **Synthetic checks**: Playwright or k6 against `/api/v1/health` and a smoke `GET /api/v1/session` (401 without token).
- **Rate limits**: Login and refresh are guarded by **rack-attack** in non-test environments (`config/initializers/rack_attack.rb`). Tune limits or set `DISABLE_RACK_ATTACK=true` only for local emergencies.

## JWT environment (production)

| Variable | Typical production | Development default |
| -------- | ------------------ | --------------------- |
| `JWT_ACCESS_TTL_SECONDS` | **900** (15 min) | 86_400 (24 h) if unset |
| `JWT_REFRESH_TTL_SECONDS` | **604800** (7 d) | Same |

Short access TTL limits damage from a leaked Bearer token; refresh uses a separate JWT `typ` and is only accepted on `POST /api/v1/session/refresh`.
