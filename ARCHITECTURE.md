# Architecture

System architecture for the Zorvyn Finance Dashboard — a FastAPI backend with role-based access control, JWT authentication, and a Next.js frontend.

```mermaid
flowchart TD
    Browser["🌐 Browser / Client"]

    subgraph FE["Next.js Frontend  :3000"]
        Pages["Pages\nLanding · Login · Dashboard\nRecords · Users"]
        AuthCtx["Auth Context\nJWT in React state\natob&#40;&#41; payload decode\nno /me roundtrip"]
        APIClient["lib/api.ts\nnative fetch wrapper\nBearer token injection"]
        Charts["Charts &#40;SSR-disabled&#41;\nAreaTrendChart\nCategoryPieChart"]
    end

    subgraph BE["FastAPI Backend  :8000"]
        CORS["CORS Middleware\nallow_origins from settings\ncredentials=True"]

        subgraph AuthLayer["Auth Layer"]
            JWT["Auth Middleware\nget_current_user&#40;&#41;\nJWT decode HS256\nDB lookup · is_active check\ncatch JWTError — not InvalidTokenError"]
            RBAC["RBAC  require_role&#40;&#41; factory\nrequire_admin\nrequire_analyst_or_admin\nrequire_any"]
        end

        subgraph Routers["Routers"]
            R_AUTH["Auth\nPOST /api/auth/login  ◎ public\nPOST /api/auth/register  ◎ admin"]
            R_USERS["Users\nGET /api/users  ◎ admin\nPATCH /api/users/:id/status  ◎ admin"]
            R_RECORDS["Records\nGET /api/records  ◎ all roles\nPOST /api/records  ◎ analyst+\nPUT /api/records/:id  ◎ analyst&#40;own&#41; · admin&#40;any&#41;\nDELETE /api/records/:id  ◎ admin"]
            R_DASH["Dashboard\nGET /api/dashboard/summary\nGET /api/dashboard/category-breakdown\nGET /api/dashboard/monthly-trend\nGET /api/dashboard/recent-activity\n◎ all roles"]
        end

        subgraph Services["Service Layer"]
            US["user_service\nhash_password · verify_password\nget_by_email · get_by_id\ncreate · update_status"]
            RS["record_service\nlist_with_filters &#40;paginated&#41;\ncreate\nupdate &#40;atomic ownership check&#41;\ndelete"]
            AS["analytics_service\nget_summary\nget_category_breakdown\nget_monthly_trend\nget_recent_activity"]
        end

        subgraph DB["SQLite  ·  aiosqlite  ·  WAL mode"]
            T_USERS[("users\nid · email · password_hash\nfull_name · role · is_active\ncreated_at")]
            T_RECORDS[("records\nid · user_id · amount · type\ncategory · description\ndate · created_at")]
            T_AUDIT[("audit_log\nid · user_id\naction · resource\ntimestamp")]
        end

        EH["Exception Handlers\n400 BAD_REQUEST\n401 UNAUTHORIZED\n403 FORBIDDEN\n404 NOT_FOUND\n422 VALIDATION_ERROR\n500 INTERNAL_ERROR"]
    end

    subgraph Responses["Response Envelopes"]
        ROK["Success\n{ success: true, data: &#123;...&#125; }\n{ success: true, data: [...],\n  meta: { total, limit, offset } }"]
        RERR["Error\n{ success: false,\n  detail: '...',\n  error_code: '...' }"]
    end

    Browser --> Pages
    Pages --> AuthCtx
    Pages --> Charts
    AuthCtx --> APIClient
    Charts --> APIClient
    APIClient -->|"Bearer JWT"| CORS

    CORS --> R_AUTH
    CORS --> JWT
    JWT --> RBAC
    RBAC --> R_USERS
    RBAC --> R_RECORDS
    RBAC --> R_DASH

    R_AUTH --> US
    R_USERS --> US
    R_RECORDS --> RS
    R_DASH --> AS

    R_AUTH -->|audit| T_AUDIT
    R_USERS -->|audit| T_AUDIT
    R_RECORDS -->|audit| T_AUDIT

    US --> T_USERS
    RS --> T_RECORDS
    AS --> T_RECORDS
    AS --> T_USERS

    BE --> EH
    EH --> RERR
    BE --> ROK
```

---

## Role Permissions

| Endpoint group | viewer | analyst | admin |
|---|:---:|:---:|:---:|
| `GET /api/records` | ✓ | ✓ | ✓ |
| `POST /api/records` | — | ✓ | ✓ |
| `PUT /api/records/:id` | — | own only | any |
| `DELETE /api/records/:id` | — | — | ✓ |
| `GET /api/users` | — | — | ✓ |
| `PATCH /api/users/:id/status` | — | — | ✓ |
| `POST /api/auth/register` | — | — | ✓ |
| `GET /api/dashboard/*` | ✓ | ✓ | ✓ |

---

## Design Notes

**Atomic ownership check** — analyst record updates use `UPDATE ... WHERE id = ? AND user_id = ?` with a `rowcount == 0` guard. No SELECT-then-UPDATE (eliminates TOCTOU race).

**JWT exception handling** — auth middleware catches `jose.JWTError`, not `jwt.exceptions.InvalidTokenError`. Wrong exception class = silent auth bypass.

**Password hashing** — `bcrypt` used directly, not via `passlib`. `passlib 1.7.4` has an unpatched break with `bcrypt >= 4.0` (removed `__about__`).

**SQLite pragmas** — `PRAGMA foreign_keys = ON` enforces FK constraints (disabled by default in SQLite). `PRAGMA journal_mode = WAL` allows concurrent readers without blocking writes.

**JWT storage** — stored in React state (not `localStorage`). Clears on page refresh by design. Prevents XSS token theft for this demo; production would use HttpOnly cookies + CSRF tokens.

**aiosqlite rows** — always `dict(row)` before `model_validate()`. Pydantic v2 requires a `dict`, not an `aiosqlite.Row`.
