# Zorvyn Backend

FastAPI backend with SQLite, JWT authentication, and role-based access control.

## Setup

```bash
# Install dependencies
uv sync --extra dev

# Copy environment file (optional — config.py has safe defaults for local dev)
# cp .env.example .env

# Seed demo data
uv run python -m app.utils.seed

# Start development server
uv run uvicorn app.main:app --reload --port 8000
```

Or use the root Makefile: `make dev-backend`, `make seed`, `make test`

## Project structure

```
app/
├── main.py              FastAPI app, CORS, lifespan startup
├── config.py            pydantic-settings (reads .env)
├── database.py          aiosqlite connection, init_db(), get_db()
├── models/
│   ├── user.py          User Pydantic schemas
│   ├── record.py        Record Pydantic schemas with date validation
│   └── auth.py          Token + Login schemas
├── services/
│   ├── user_service.py        User CRUD
│   ├── record_service.py      Records CRUD with dynamic filter builder
│   └── analytics_service.py  Raw SQL aggregation queries
├── routers/
│   ├── auth.py          POST /api/auth/login, /register
│   ├── users.py         GET /api/users, PATCH /api/users/{id}/status
│   ├── records.py       CRUD /api/records
│   └── dashboard.py     GET /api/dashboard/*
├── middleware/
│   ├── auth.py          get_current_user() — JWT decode + DB lookup
│   └── rbac.py          require_role() factory + convenience aliases
└── utils/
    ├── exceptions.py    Custom HTTP exception handlers
    └── seed.py          Demo data seeder
```

## RBAC

Three roles with declarative `Depends()` gates:

| Role | Records | Users | Dashboard |
|---|---|---|---|
| viewer | read | — | read |
| analyst | read + create + edit own | — | read |
| admin | full CRUD | full CRUD | read |

RBAC is implemented as a factory function:
```python
# middleware/rbac.py
def require_role(*roles: str):
    async def _check_role(current_user = Depends(get_current_user)) -> UserInDB:
        if current_user.role not in roles:
            raise HTTPException(403, ...)
        return current_user
    return _check_role

# Usage in routers:
@router.post("/records")
async def create_record(user = Depends(require_analyst_or_admin)):
    ...
```

## Database

SQLite with WAL mode for concurrent reads. Pragmas applied per-connection:
- `PRAGMA foreign_keys = ON` — enforce FK constraints (disabled by default in SQLite)
- `PRAGMA journal_mode = WAL` — allow concurrent readers

Indexes on `records(date, type, user_id, category)` for analytics query performance.

## Running tests

```bash
uv run pytest -v
```

Tests use an in-memory SQLite DB via `app.dependency_overrides[get_db]`. Each test gets a fresh schema — no cleanup needed between tests.

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `SECRET_KEY` | `dev-secret-change-in-production` | JWT signing secret — **change in production** |
| `ALGORITHM` | `HS256` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60` | Token TTL |
| `DATABASE_URL` | `./data/zorvyn.db` | SQLite file path |
| `CORS_ORIGINS` | `http://localhost:3000` | Comma-separated allowed origins |
| `LOG_LEVEL` | `INFO` | Python logging level |

A startup `WARNING` is logged if the default `SECRET_KEY` is detected.

## Password hashing

Uses `bcrypt` directly rather than `passlib[bcrypt]`. This is a deliberate choice: `passlib` 1.7.4 has an unpatched compatibility break with `bcrypt >= 4.0` (it reads a `__about__` attribute that was removed). The raw `bcrypt` API is two lines and has no transitive risk:

```python
def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())
```
