# Zorvyn Finance Dashboard

![Python](https://img.shields.io/badge/Python-3.12+-3776AB?logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-WAL_mode-003B57?logo=sqlite&logoColor=white)
![Tests](https://img.shields.io/badge/tests-25_passing-22c55e)

A finance data processing system with role-based access control, real-time analytics, and an animated React dashboard. FastAPI + SQLite backend with JWT auth and a three-tier RBAC model (viewer / analyst / admin). Next.js 14 frontend with Framer Motion, GSAP scroll animations, and Recharts data visualization.

---

## Prerequisites

- Python ≥ 3.12
- Node.js ≥ 18
- [uv](https://docs.astral.sh/uv/) — Python package manager (`pip install uv` or `curl -LsSf https://astral.sh/uv/install.sh | sh`)
- make (pre-installed on macOS/Linux; Windows: use WSL or Git Bash)

---

## Quickstart

```bash
# Install all dependencies
make install

# Seed demo data — resets any existing local data
make seed

# Run both services concurrently
make dev
```

- Backend: [http://localhost:8000](http://localhost:8000)
- Frontend: [http://localhost:3000](http://localhost:3000)
- API Docs: [http://localhost:8000/docs](http://localhost:8000/docs)

### Demo credentials

| Email | Password | Role |
|---|---|---|
| admin@zorvyn.dev | admin123 | admin |
| analyst@zorvyn.dev | analyst123 | analyst |
| viewer@zorvyn.dev | viewer123 | viewer |

---

## Architecture Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Database | SQLite + aiosqlite | Zero-dependency evaluation setup. Production would use PostgreSQL with asyncpg and connection pooling. |
| ORM | Raw SQL | Every query is visible and auditable. No N+1 surprises, no lazy-loading accidents. Production would use SQLAlchemy for a larger codebase. |
| Roles | Field on `users` table | Three fixed roles (viewer/analyst/admin) don't justify a join-heavy permissions table. Production would use a `roles` + `permissions` table for dynamic role creation without code changes. |
| RBAC | `require_role()` Depends factory | Declarative, testable, and visible in every router. Each endpoint explicitly declares its required roles. |
| JWT storage | React state (not localStorage) | Clears on page refresh by design — appropriate for a demo. Prevents XSS token theft. Production would use HttpOnly cookies with CSRF protection. |
| Animations | Framer Motion (components) + GSAP (scroll only) | Framer Motion integrates natively with React's render cycle. GSAP's imperative DOM manipulation is better suited for complex scroll choreography. |
| Smooth scroll | Lenis scoped to Landing page | Applying Lenis to the root layout conflicts with the dashboard's sidebar scroll container. |
| HTTP client | Native `fetch` wrapper | No axios dependency — simple REST calls with a Bearer token don't justify a 13kb library. |

---

## API Reference

### Auth
```
POST /api/auth/login              Body: { email, password }
                                  Returns: { access_token, token_type }

POST /api/auth/register           Body: { email, password, full_name, role }
                                  Auth: admin only
```

### Users
```
GET   /api/users                  Auth: admin only
PATCH /api/users/{id}/status      Body: { is_active }   Auth: admin only
```

### Records
```
GET    /api/records               ?type, category, start_date, end_date, limit, offset
                                  Auth: all roles

POST   /api/records               Body: { amount, type, category, description?, date }
                                  Auth: analyst, admin

PUT    /api/records/{id}          Body: partial record fields
                                  Auth: analyst (own records), admin (any)

DELETE /api/records/{id}          Auth: admin only
```

### Dashboard
```
GET /api/dashboard/summary           Auth: all roles
GET /api/dashboard/category-breakdown Auth: all roles
GET /api/dashboard/monthly-trend     Auth: all roles
GET /api/dashboard/recent-activity   Auth: all roles
```

### Response envelope
```json
// Success
{ "success": true, "data": { ... } }

// Paginated list
{ "success": true, "data": [...], "meta": { "total": 75, "limit": 20, "offset": 0 } }

// Error
{ "success": false, "detail": "Record not found", "error_code": "NOT_FOUND" }
```

---

## Project Structure

```
zorvyn/
├── backend/           FastAPI app, services, RBAC middleware, tests
├── frontend/          Next.js 14 dashboard with animations
├── ARCHITECTURE.md    Mermaid system architecture diagram
├── Makefile           Common development commands
└── README.md          This file
```

See [`ARCHITECTURE.md`](ARCHITECTURE.md) for a full system flowchart. See `backend/README.md` and `frontend/README.md` for service-specific details.

---

## Make targets

| Command | Description |
|---|---|
| `make install` | Install all dependencies |
| `make dev` | Run backend + frontend concurrently |
| `make dev-backend` | Run backend only |
| `make dev-frontend` | Run frontend only |
| `make test` | Run pytest suite |
| `make lint` | Ruff check + format check |
| `make lint-fix` | Ruff auto-fix + format |
| `make seed` | Seed demo data (resets existing local data) |

---

## Production considerations

- **Database**: Swap SQLite for PostgreSQL with `asyncpg`. Change placeholder syntax (`?` → `$1`).
- **ORM**: Introduce SQLAlchemy for migrations and complex queries.
- **Auth**: Replace JWT-in-state with HttpOnly cookies + CSRF tokens.
- **Roles**: Extract to a `roles` + `permissions` table for dynamic RBAC.
- **Containerisation**: Add Dockerfiles + a `docker-compose.yml` for both services. Enable `output: "standalone"` in `next.config.ts` for the Next.js build.

---

## Tech stack

**Backend:** Python 3.12, FastAPI, aiosqlite, Pydantic v2, python-jose, bcrypt, pytest

**Frontend:** Next.js 14, TypeScript, Tailwind CSS v3, Framer Motion, GSAP, Lenis, Recharts, shadcn/ui, sonner
