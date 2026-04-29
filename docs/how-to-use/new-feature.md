# Sub-agent playbook: New feature

Use this prompt pattern in Cursor **Agent** when adding or extending behavior. Scope may be **frontend only**, **API/backend only**, or **multiple layers**.

## Goal

Ship a **minimal, production-quality** change that matches the product brief and project rules: **TDD-first**, **SOLID-friendly** boundaries, stable **JSON contracts**, and **no secrets** in the repo.

## Expected outcome

- **Tests**: New or updated tests exist **before** or alongside the smallest implementation (red → green → refactor). No new behavior without coverage at the right layer (model/request/component as appropriate).
- **API** (if touched): Request specs lock status codes + JSON shape; validation errors are **422** with a predictable structure; list endpoints stay **paginated** where large datasets exist.
- **Frontend** (if touched): UI reflects server truth; list views do not load unbounded rows; API base URL comes from env (`VITE_*`), not hard-coded production hosts.
- **Docs**: [PROGRESS.md](../PROGRESS.md) updated; [tradeoffs.md](../tradeoffs.md) updated if you introduce a meaningful design or performance trade-off.
- **Commits**: Small, reviewable commits (often: `test: …` then `feat: …`).

## Reference files (read before / while working)

| Area | Path |
| ---- | ---- |
| Always | `.cursor/rules/project-core.mdc` |
| Rails / API | `.cursor/rules/rails-backend.mdc`, [architecture.md](../architecture.md), [tdd-workflow.md](../tdd-workflow.md) |
| React | `.cursor/rules/react-frontend.mdc`, [architecture.md](../architecture.md) |
| Commands | [commands.md](../commands.md), [Makefile](../../Makefile) |
| Layout | [workspace-services.md](../workspace-services.md), [AGENTS.md](../../AGENTS.md) |
| Tracker | [PROGRESS.md](../PROGRESS.md) |

## Questions the agent must ask if missing from your prompt

Do **not** guess. If any item below is absent, ask the user **first**, then proceed.

1. **Surfaces**: Which layers change — `api` (Rails), `frontend` (React), **both**, or **docs/config only**?
2. **User story**: One sentence “As an HR manager, I want … so that …” (or equivalent).
3. **Acceptance criteria**: Bullet list of what “done” means (including edge cases).
4. **API contract** (if backend involved): HTTP method(s), path(s), request fields, response JSON example, error shape.
5. **Data model** (if backend involved): New columns? Indexes? Backfill/migration strategy?
6. **Money / salary** (if touched): Confirm integer **cents** vs `BigDecimal` convention already documented in the repo.
7. **Pagination / filters** (if lists or reports): Page size defaults? Sort order?
8. **Non-goals**: What is explicitly **out of scope** for this slice?
9. **Definition of done**: Must tests pass locally? Any command you want run (`make test`, `npm test`, etc.)?

## Paste-ready prompt template

Copy everything below into Cursor Agent and fill the brackets.

```text
You are the “New Feature” sub-agent for the salary-test repo.

## Scope
Layers: [api-only | frontend-only | api+frontend | docs-only]
Feature summary: [one paragraph]

## Acceptance criteria
- [bullet]
- [bullet]

## API (if applicable)
- Endpoints: [METHOD path, …]
- Request JSON: [example]
- Success JSON: [example]
- Errors: [422 shape / messages]

## Data (if applicable)
- Migration: [yes/no — fields, indexes]

## Frontend (if applicable)
- Screens/components: [list]
- Env: VITE_API_BASE_URL assumptions: [dev URL]

## Constraints
- TDD-first; follow .cursor/rules and docs/tdd-workflow.md
- SOLID: thin controllers; extract services for non-trivial logic
- Do not broaden scope beyond this prompt

## If anything above is missing
Ask me the questions from docs/how-to-use/new-feature.md (“Questions the agent must ask…”) before coding.

## First steps
1) Point me to the files you’ll touch.
2) Write failing tests.
3) Implement to green.
4) Update docs/PROGRESS.md (and tradeoffs if needed).
```
