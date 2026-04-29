# Agent / contributor guide

## Docs

- Start with [docs/README.md](./docs/README.md).
- **TDD**: [docs/tdd-workflow.md](./docs/tdd-workflow.md) — tests before implementation.
- **SOLID**: [docs/solid-principles.md](./docs/solid-principles.md).
- **Commands**: [docs/commands.md](./docs/commands.md); root [Makefile](./Makefile) mirrors common tasks.

## Cursor rules

Live in **`.cursor/rules/`**:

| File | Scope |
| ---- | ------ |
| `project-core.mdc` | Always — TDD, SOLID, stack, security |
| `rails-backend.mdc` | `api/**/*.rb` |
| `react-frontend.mdc` | `frontend/**/*.{ts,tsx}` |

Duplicate copy-paste blocks (e.g. offline setup): [docs/cursor-rules/README.md](./docs/cursor-rules/README.md). If the SPA is not under `frontend/`, update `globs` in `react-frontend.mdc`.

## Incremental commits

Prefer small commits that tell a story: failing test → passing implementation → refactor.
