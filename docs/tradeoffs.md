# Trade-offs and notes

Fill in as implementation progresses.

## Database

- **SQLite** for the assignment: simple, file-backed, sufficient for ~10k rows and demo deploys. Single-writer limitation acceptable here.
- **Production scale**: PostgreSQL, connection pooling, backups; consider read replica if insight queries dominate.

## Seed performance

- Target: bulk `insert_all` (or batched), minimal callbacks, single read of name files.
- Record: hardware, Ruby version, row count, seconds — for reviewer context.

## Stats implementation

- Prefer **SQL aggregates** for min/max/avg/count; document if any stats use Ruby post-processing.

## SPA + API

- CORS allowlist per environment; API base URL injected at Vite build for production static hosting.

## AI usage (assessment artifact)

Optional: append prompts or workflow notes (what you asked the model, what you verified manually).
