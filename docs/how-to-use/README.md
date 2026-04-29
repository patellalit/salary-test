# How to use Cursor “sub-agents” (playbooks)

This folder defines **two repeatable workflows**. You can use them in two ways:

1. **Cursor project subagents** (configured under [`.cursor/agents/`](../../.cursor/agents/README.md))
2. **Paste prompts** below (same checklists, artisanal control)

## Native subagents (recommended)

Per [Cursor Subagents](https://cursor.com/docs/agent/subagents), each file in **`.cursor/agents/*.md`** has YAML frontmatter (`name`, `description`, `model`, …) plus instructions.

| Agent file | Slash example | When to use |
| ---------- | ------------- | ----------- |
| [.cursor/agents/new-feature.md](../../.cursor/agents/new-feature.md) | `/new-feature add paginated employee export` | New behavior in `api/` and/or `frontend/` |
| [.cursor/agents/bugfix-debug.md](../../.cursor/agents/bugfix-debug.md) | `/bugfix-debug flaky test in employee stats service` | Regressions, wrong behavior, flakes |

The **description** field helps the main Agent delegate; long checklists stay in the playbooks here.

## Playbooks (paste templates)

| Playbook | Use when |
| -------- | -------- |
| [new-feature.md](./new-feature.md) | Adding or changing product behavior (API, backend logic, frontend UI, or several layers) |
| [bugfix-debug.md](./bugfix-debug.md) | Fixing incorrect behavior, regressions, flaky tests, or production-like incidents |

## How to trigger (paste workflow)

1. Open **Agent** (or **Composer**) in this repo.
2. Paste the **full prompt template** from the playbook you need *or* invoke `/new-feature` / `/bugfix-debug` with your context.
3. Fill every **bracketed** field you already know.
4. If anything in **“Questions the agent must ask if missing”** is not answered, the agent should **stop and ask you** before editing code.

## Reference map (all playbooks)

| Topic | Path |
| ----- | ---- |
| Project rules (Cursor) | `.cursor/rules/project-core.mdc`, `.cursor/rules/rails-backend.mdc`, `.cursor/rules/react-frontend.mdc` |
| Contributor entry | [AGENTS.md](../../AGENTS.md) |
| Architecture | [architecture.md](../architecture.md) |
| TDD | [tdd-workflow.md](../tdd-workflow.md) |
| SOLID | [solid-principles.md](../solid-principles.md) |
| Commands / Makefile | [commands.md](../commands.md), [Makefile](../../Makefile) |
| Service layout | [workspace-services.md](../workspace-services.md) |
| Progress tracker | [PROGRESS.md](../PROGRESS.md) |
| Trade-offs / perf | [tradeoffs.md](../tradeoffs.md) |

## After each run

- Update [PROGRESS.md](../PROGRESS.md) (done / next).
- Prefer **small commits**: failing test → green → refactor.
