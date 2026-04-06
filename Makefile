.PHONY: up down logs shell migrate makemigration test lint build

# Start all services
up:
	docker-compose up -d

# Start with logs visible
up-fg:
	docker-compose up

# Stop all services
down:
	docker-compose down

# Follow logs (optional: make logs service=backend)
logs:
	docker-compose logs -f $(service)

# Open a shell in the backend container
shell:
	docker-compose exec backend bash

# Run Alembic migrations
migrate:
	docker-compose exec backend alembic upgrade head

# Create a new migration (usage: make makemigration msg="add expenses table")
makemigration:
	docker-compose exec backend alembic revision --autogenerate -m "$(msg)"

# Run backend tests
test:
	docker-compose exec backend pytest tests/ -v

# Run backend linter
lint:
	docker-compose exec backend ruff check app/

# Rebuild containers
build:
	docker-compose build

# Reset database (WARNING: destroys all data)
reset-db:
	docker-compose down -v
	docker-compose up -d postgres
	sleep 3
	docker-compose exec backend alembic upgrade head
