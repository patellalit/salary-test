# Salary assessment — commands run inside Docker Compose services (repo root).
# Do not invoke Ruby/Node toolchain directly on the host for project tasks.

COMPOSE := docker compose

.PHONY: help up down recreate rebuild logs ps \
	api-bundle api-db api-db-reset-seed api-seed-employees api-seed-employees-clear \
	api-test api-console api-server frontend-install frontend-dev frontend-test frontend-build frontend-lint test

help:
	@echo "All dev tasks use Docker Compose. From repo root:"
	@echo ""
	@echo "  Stack:"
	@echo "  make up              - start api + web (detached)"
	@echo "  make down            - stop Compose stack"
	@echo "  make recreate        - force-recreate containers"
	@echo "  make rebuild         - rebuild images + web npm install + up"
	@echo "  make logs | make ps"
	@echo ""
	@echo "  API (Rails) — docker compose run --rm api …"
	@echo "  make api-bundle           - bundle install"
	@echo "  make api-db               - db:prepare"
	@echo "  make api-db-reset-seed    - db:reset + employees:seed (wipes DB)"
	@echo "  make api-seed-employees       - rake employees:seed"
	@echo "  make api-seed-employees-clear - CLEAR=1 employees:seed"
	@echo "  make api-test             - test DB prepare + Rails test"
	@echo "  make api-console          - bin/rails console"
	@echo ""
	@echo "  Web (Vite) — docker compose run --rm web …"
	@echo "  make frontend-install     - npm install"
	@echo "  make frontend-dev         - foreground: docker compose up web"
	@echo "  make frontend-test | frontend-build | frontend-lint"
	@echo ""
	@echo "  Servers (foreground, same CMD as compose up):"
	@echo "  make api-server           - compose up api"
	@echo ""
	@echo "  make test                 - api-test + frontend-test"
	@echo "See docs/commands.md"

## Compose stack
up:
	$(COMPOSE) up -d --build

down:
	$(COMPOSE) down

recreate:
	$(COMPOSE) up -d --force-recreate

rebuild:
	$(COMPOSE) build --no-cache
	$(COMPOSE) run --rm web sh -lc "npm install"
	$(COMPOSE) up -d --force-recreate --build

logs:
	$(COMPOSE) logs -f

ps:
	$(COMPOSE) ps

## API — always via container
RUN_API := $(COMPOSE) run --rm api

api-bundle:
	$(RUN_API) bundle install

api-db:
	$(RUN_API) bin/rails db:prepare

api-db-reset-seed:
	$(RUN_API) sh -lc "bin/rails db:reset && bin/rails employees:seed"

api-seed-employees:
	$(RUN_API) bin/rails employees:seed

api-seed-employees-clear:
	$(COMPOSE) run --rm -e CLEAR=1 api bin/rails employees:seed

api-test:
	$(RUN_API) sh -lc "RAILS_ENV=test bin/rails db:test:prepare && bin/rails test"

api-console:
	$(RUN_API) bin/rails console

api-server:
	$(COMPOSE) up api

## Frontend — via web service
RUN_WEB := $(COMPOSE) run --rm web

frontend-install:
	$(RUN_WEB) npm install

frontend-dev:
	$(COMPOSE) up web

frontend-test:
	$(RUN_WEB) npm run test

frontend-build:
	$(RUN_WEB) npm run build

frontend-lint:
	$(RUN_WEB) npm run lint

test: api-test frontend-test
