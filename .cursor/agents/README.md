# Project subagents (`/.cursor/agents`)

These files follow [Cursor Subagents](https://cursor.com/docs/agent/subagents): Markdown with YAML frontmatter (`name`, `description`, `model`, …) and a prompt body.

| File | Invoke | Purpose |
| ---- | ------ | ------- |
| [new-feature.md](./new-feature.md) | `/new-feature` … | TDD feature work in `api/` and/or `frontend/` |
| [bugfix-debug.md](./bugfix-debug.md) | `/bugfix-debug` … | Repro-led fixes across stack |

Long-form checklists and paste templates live under **`docs/how-to-use/`**.

Add new `.md` files here for additional specialists; keep **descriptions** specific so Agent knows when to delegate.
