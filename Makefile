# Salary assessment — convenience targets. Requires `api/` and `frontend/` after scaffold.
COMPOSE := docker compose
.PHONY: help up down recreate rebuild logs ps \
	api-bundle api-test api-server frontend-install frontend-dev test

help:
	@echo "Targets (run from repo root):"
	@echo "  Docker Compose (api + web from docker-compose.yml):"
	@echo "  make up              - start all services (detached), build images if needed"
	@echo "  make down            - stop and remove containers, networks"
	@echo "  make recreate        - recreate containers (--force-recreate), no image rebuild"
	@echo "  make rebuild         - rebuild images (--no-cache), npm install into web volume, then up"
	@echo "  make logs            - tail service logs (-f)"
	@echo "  make ps              - list compose services"
	@echo ""
	@echo "  make api-bundle      - bundle install in api/"
	@echo "  make api-db          - db:prepare in api/"
	@echo "  make api-test        - Rails tests in api/"
	@echo "  make api-server      - Rails server :3500"
	@echo "  make frontend-install - npm install in frontend/"
	@echo "  make frontend-dev    - Vite dev server"
	@echo "  make test            - api-test (extend with frontend when wired)"
	@echo "See docs/commands.md for details."

## Docker Compose — all services defined in docker-compose.yml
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

api-bundle:
	cd api && bundle install

api-db:
	cd api && bin/rails db:prepare

api-test:
	cd api && bin/rails test

api-server:
	cd api && bin/rails server -b 0.0.0.0 -p 3500

frontend-install:
	cd frontend && npm install

frontend-dev:
	cd frontend && npm run dev

test: api-test
