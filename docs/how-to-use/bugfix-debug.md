# Sub-agent playbook: Bug fix & debug

Use this prompt pattern in Cursor **Agent** when something is **wrong**, **regressed**, **flaky**, or **unclear**—whether the root cause is in **frontend**, **API**, **database**, **seed**, **Docker**, or **CI**.

## Goal

Produce a **correct, minimal** fix with **evidence** (failing test or repro), **root-cause explanation**, and **guardrails** so the bug does not return silently.

## Expected outcome

- **Repro → test**: A failing **automated** test (or a documented minimal repro script) exists **before** the fix, unless the issue is purely environmental—then document the exact command sequence in [tradeoffs.md](../tradeoffs.md) or the PR description.
- **Fix**: Smallest change that addresses the root cause; no unrelated refactors.
- **Verification**: Relevant test suite passes; if UI bug, note what was checked manually (or add a lightweight RTL/Playwright check if already in use).
- **Observability** (if production-like): Log lines or error messages improved only when it helps diagnose recurrence—avoid noisy logs.
- **Docs**: [PROGRESS.md](../PROGRESS.md) updated; if the bug revealed a design constraint, add a short note to [tradeoffs.md](../tradeoffs.md).

## Reference files (read before / while working)

| Area | Path |
| ---- | ---- |
| Always | `.cursor/rules/project-core.mdc` |
| Rails / API | `.cursor/rules/rails-backend.mdc`, [architecture.md](../architecture.md), [tdd-workflow.md](../tdd-workflow.md) |
| React | `.cursor/rules/react-frontend.mdc` |
| Run / reproduce | [commands.md](../commands.md), [Makefile](../../Makefile), [workspace-services.md](../workspace-services.md) |
| Tracker | [PROGRESS.md](../PROGRESS.md) |

## Questions the agent must ask if missing from your prompt

Ask the user **before** deep debugging when any of these are unknown:

1. **Symptom**: What exactly fails (user-visible text, HTTP status, stack trace snippet)?
2. **Expected vs actual**: Two crisp bullets.
3. **Repro steps**: Numbered list from clean state (or “intermittent — frequency …”).
4. **Environment**: Local host vs Docker vs CI? Ruby / Node versions if relevant?
5. **Scope**: Which layer do you suspect—`api`, `frontend`, DB, seed, Compose, CI?
6. **Regression window**: Last known good commit or date?
7. **Data state**: Fresh DB vs seeded 10k? Migration version?
8. **Severity / urgency**: Blocker vs nice-to-fix (sets how far to chase flakes).
9. **Definition of done**: Which commands must be green (`cd api && bin/rails test`, `cd frontend && npm test`, etc.)?

## Paste-ready prompt template

```text
You are the “Bugfix / Debug” sub-agent for the salary-test repo.

## Symptom
[describe]

## Expected
[…]

## Actual
[…]

## Repro steps
1. […]
2. […]

## Environment
- Host vs Docker: […]
- Branch/commit: […]
- DB state: [fresh | migrated | seeded]

## Suspected area
[api | frontend | db | seed | docker | ci | unknown]

## Evidence
[Paste logs/stack traces; redact secrets]

## Constraints
- TDD: add a failing test first when possible
- Minimal fix; no scope creep
- Follow .cursor/rules

## If anything above is missing
Ask me the questions from docs/how-to-use/bugfix-debug.md (“Questions the agent must ask…”) before changing code.

## First steps
1) Restate the hypothesis.
2) Locate the code path (files).
3) Add the smallest failing test or repro harness.
4) Fix + verify + update docs/PROGRESS.md.
```
