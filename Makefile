.PHONY: help install dev-backend dev-frontend dev test lint lint-fix seed

help: ## show available targets
	@awk 'BEGIN {FS = ":.*##"; print "Available targets:"} \
	  /^[a-zA-Z0-9_-]+:.*##/ {printf "  %-18s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# ── Local development ─────────────────────────────────────────────────────────
install: ## install all dependencies (uv sync + npm install)
	cd backend && uv sync --extra dev
	cd frontend && npm install

dev-backend: ## run backend with hot-reload on :8000
	cd backend && uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

dev-frontend: ## run frontend with hot-reload on :3000
	cd frontend && npm run dev

dev: ## run backend + frontend concurrently
	@make -j2 dev-backend dev-frontend

# ── Quality ───────────────────────────────────────────────────────────────────
test: ## run pytest suite
	cd backend && uv run pytest -v

lint: ## ruff check + format check
	cd backend && uv run ruff check app tests && uv run ruff format --check app tests

lint-fix: ## ruff auto-fix + format
	cd backend && uv run ruff check --fix app tests && uv run ruff format app tests

# ── Database ──────────────────────────────────────────────────────────────────
seed: ## seed database with demo data (3 users, 75 records)
	cd backend && uv run python -m app.utils.seed
