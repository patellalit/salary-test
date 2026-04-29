# TDD workflow

## Policy

**Tests first, then implementation** for new behavior. Refactor only with a green suite (except trivial renames with IDE-safe refactors).

## Red → Green → Refactor

1. **Red**: Write a failing test that expresses the requirement (name, assertion messages, and data setup should read like examples).
2. **Green**: Implement the smallest change to pass (avoid speculative features).
3. **Refactor**: Improve names and structure; keep tests green.

## Test pyramid (this project)

| Layer | Rails | React |
| ----- | ----- | ----- |
| **Unit** | Model validations, PORO/service stats logic (pure where possible) | Pure functions, formatters, hooks with mocked fetch |
| **Integration** | Request specs — HTTP status, JSON shape, pagination, error bodies | Components + RTL with MSW or stubbed clients |
| **E2E** | Optional, short path (e.g. Playwright) for demo only — not the default for every story |

Tests must be **fast** and **deterministic** (fixed clocks, no real network in unit/integration).

## Suggested order of work (TDD slices)

1. **Employee model**: validations and DB constraints — model specs first.
2. **CRUD API**: request specs for each action; then controllers/serializers.
3. **Stats**: service or query object specs for aggregation edge cases (empty set, one row, outliers); then endpoints.
4. **Seed**: script tests or smoke task that assert row count and idempotency strategy (document if truncate vs append).
5. **UI**: test-driven slices per screen (list → create → edit → delete → insights).

## Commits

Prefer **one logical change per commit**: e.g. `test: employees#create rejects invalid salary`, then `feat: employees#create returns 201`.

## When skipping strict TDD

Rare exceptions: generated boilerplate, config-only changes. Note the reason in the commit body if a feature ships without a preceding test (should be unusual).
