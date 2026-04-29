# Trade-offs and notes

Fill in as implementation progresses.

## Database

- **SQLite** for the assignment: simple, file-backed, sufficient for ~10k rows and demo deploys. Single-writer limitation acceptable here.
- **Production scale**: PostgreSQL, connection pooling, backups; consider read replica if insight queries dominate.

## Seed performance

- **Implementation**: `employees:seed` uses `Employee.insert_all!` in batches of **500** after optional `Employee.delete_all` when `CLEAR=1`.
- **Name files**: `api/db/seed_data/first_names.txt` and `last_names.txt` (~149 × ~225 lines) combined deterministically for 10,000 unique rows.
- **Sample timing** (Docker `ruby:3.3-bookworm`, Apple Silicon host): **~0.34s** for inserts (~1.3s wall including `db:prepare` and boot).

## Stats implementation

- Prefer **SQL aggregates** for min/max/avg/count; document if any stats use Ruby post-processing.

## SPA + API

- CORS allowlist per environment; API base URL injected at Vite build for production static hosting.

## AI usage (assessment artifact)

Optional: append prompts or workflow notes (what you asked the model, what you verified manually).
