# Zorvyn Frontend

Next.js 14 (App Router) dashboard with animations and real-time finance data visualization.

## Setup

```bash
npm install
# cp .env.example .env.local  # optional — defaults to http://localhost:8000
npm run dev
```

Or use the root Makefile: `make dev-frontend`

## Project structure

```
src/
├── app/
│   ├── layout.tsx           Root layout: AuthProvider + Toaster
│   ├── page.tsx             Landing page (GSAP + Lenis)
│   ├── login/page.tsx       Login form
│   └── dashboard/
│       ├── layout.tsx       Dashboard shell: Sidebar + auth guard
│       ├── page.tsx         Overview: stat cards + charts
│       ├── records/page.tsx Records table with CRUD dialogs
│       └── users/page.tsx   User management (admin only)
├── components/
│   ├── ui/                  shadcn/ui components (auto-generated)
│   ├── charts/
│   │   ├── AreaTrendChart.tsx   Recharts area chart for monthly trends
│   │   └── CategoryPieChart.tsx Recharts donut chart for categories
│   ├── animations/
│   │   └── LenisProvider.tsx    Smooth scroll (Landing page only)
│   └── layout/
│       ├── Sidebar.tsx      Navigation sidebar with role-gated links
│       └── Header.tsx       Page header component
└── lib/
    ├── api.ts               Native fetch wrapper + typed API methods
    └── auth-context.tsx     JWT-in-state auth context
```

## Animation approach

| Library | Used for |
|---|---|
| **Framer Motion** | Component animations: page transitions, hover effects, mount/unmount, staggered entry |
| **GSAP + ScrollTrigger** | Scroll-triggered sequences: Landing hero reveal, feature card parallax |
| **Lenis** | Smooth scroll — scoped to Landing page only. Not applied to dashboard to avoid sidebar scroll conflicts |
| **Recharts** | Data visualization with built-in `animationDuration` |

Recharts and GSAP components use `dynamic(() => import(...), { ssr: false })` to prevent SSR errors.

## Auth

JWT is stored in React state (not localStorage). This means it clears on page refresh — intentional for this demo. The context decodes the JWT payload to extract user info without a `/me` API call.

Role-conditional UI:
- Create/Edit record buttons: visible to `analyst` and `admin`
- Delete button: visible to `admin` only
- Users page: visible to `admin` only (redirects others)

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000` | Backend URL (baked into bundle at build time) |
