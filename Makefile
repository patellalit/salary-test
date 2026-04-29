# Salary assessment — convenience targets. Requires `api/` and `frontend/` after scaffold.
.PHONY: help api-bundle api-test api-server frontend-install frontend-dev test

help:
	@echo "Targets (run from repo root):"
	@echo "  make api-bundle      - bundle install in api/"
	@echo "  make api-db          - db:prepare in api/"
	@echo "  make api-test        - Rails tests in api/"
	@echo "  make api-server      - Rails server :3000"
	@echo "  make frontend-install - npm install in frontend/"
	@echo "  make frontend-dev    - Vite dev server"
	@echo "  make test            - api-test (extend with frontend when wired)"
	@echo "See docs/commands.md for details."

api-bundle:
	cd api && bundle install

api-db:
	cd api && bin/rails db:prepare

api-test:
	cd api && bin/rails test

api-server:
	cd api && bin/rails server -b 0.0.0.0 -p 3000

frontend-install:
	cd frontend && npm install

frontend-dev:
	cd frontend && npm run dev

test: api-test
