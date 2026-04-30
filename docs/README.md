# Salary management — project documentation

Assessment project: HR-facing salary tool (Rails API + React/Vite), 10k seed, TDD-first delivery.

| Document | Purpose |
| -------- | ------- |
| [architecture.md](./architecture.md) | System shape, boundaries, data model, API sketch |
| [tdd-workflow.md](./tdd-workflow.md) | Red–green–refactor, test layers, commit rhythm |
| [solid-principles.md](./solid-principles.md) | How SOLID maps to Rails/React in this repo |
| [development-setup.md](./development-setup.md) | Step-by-step dev setup, Compose, **login accounts** |
| [commands.md](./commands.md) | Local commands, env vars, Makefile; host + Docker |
| [tradeoffs.md](./tradeoffs.md) | Decisions, performance notes, production scale path |
| [cursor-rules/README.md](./cursor-rules/README.md) | Backup templates for `.cursor/rules/*.mdc` (canonical rules live in repo root `.cursor/rules/`) |
| [workspace-services.md](./workspace-services.md) | `api/` + `frontend/` + DB layout, Compose reference, scaffold commands |
| [PROGRESS.md](./PROGRESS.md) | Done / pending / next steps |
| [how-to-use/README.md](./how-to-use/README.md) | Cursor playbooks + how to use `/new-feature` and `/bugfix-debug` |
| [`.cursor/agents/README.md`](../.cursor/agents/README.md) | Project subagent definitions (Cursor-native) |
| [README.md](../README.md) | Run instructions (host + Docker) |
| [DEPLOYMENT.md](../DEPLOYMENT.md) | Build/env notes for real deploys |
| [next-phases.md](./next-phases.md) | Historical plan + backlog (core phases **delivered** on SQLite) |
| [monitoring.md](./monitoring.md) | Health endpoints, OpenAPI URL, JWT env, observability notes |

## Artifacts for reviewers

Keep short notes here or in `tradeoffs.md`: seed timings, prompts used with AI tools, CI links, deploy URL, demo video link.
