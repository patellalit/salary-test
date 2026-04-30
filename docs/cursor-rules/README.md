# Cursor rules — backup reference

**Canonical** project rules live in the repo root:

| Path | `alwaysApply` / `globs` |
| ---- | ------------------------- |
| [`.cursor/rules/project-core.mdc`](../../.cursor/rules/project-core.mdc) | `alwaysApply: true` |
| [`.cursor/rules/docker-workflow.mdc`](../../.cursor/rules/docker-workflow.mdc) | `alwaysApply: true` |
| [`.cursor/rules/rails-backend.mdc`](../../.cursor/rules/rails-backend.mdc) | `globs: api/**/*.rb` |
| [`.cursor/rules/react-frontend.mdc`](../../.cursor/rules/react-frontend.mdc) | `globs: frontend/**/*.{ts,tsx}` |

Edit those files when changing team standards. After moving the Rails or React app to a different directory, update **globs** in the corresponding rule.

See also [AGENTS.md](../../AGENTS.md).
