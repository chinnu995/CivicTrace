# CivicTrace AI

**Predictive Civic Intelligence and Infrastructure Resolution Platform**

- **Team:** Syntax Terror
- **Domain:** Governance and Civic Life
- **Tagline:** *One Problem. One Case. Verified Resolution.*

---

## Overview

CivicTrace AI is a full-stack civic infrastructure reporting, prioritisation, repair tracking, and citizen-verified resolution platform. It connects **Citizens**, **Municipal Administrators**, **Field Workers**, and the **General Public** through four interconnected interfaces:

1. **Public Civic Intelligence Dashboard** (`/`, `/public-dashboard`) — Unauthenticated, sanitised civic data, interactive OpenStreetMap view, and category/status analytics.
2. **Citizen Portal** (`/citizen`) — 6-step smart complaint reporting wizard, AI issue detection, GPS/map pin placement, duplicate check, case tracking, and citizen-verified closure (confirm or reopen with reason).
3. **Government Administration Command Centre** (`/admin`) — Municipal KPIs, case management with CSV export, side-by-side duplicate intelligence, explainable priority scoring (40/30/20/10), hotspot intelligence map, department performance, and read-only digital audit trail.
4. **Field Worker Portal** (`/worker`) — Mobile-first assignment cards, status transitions, and after-repair photographic evidence upload with before-and-after AI comparison.

---

## Core Intelligence Features

1. **AI-Powered Issue Detection** — Automated visual classification with confidence, severity/safety estimates, and explicit uncertainty/limitations.
2. **Intelligent Duplicate Detection** — Groups nearby similar reports into one canonical case while preserving every citizen's original evidence.
3. **Explainable Priority Scoring** — Transparent 100-point scoring across Damage Severity (40%), Public Safety Risk (30%), Repeat Reports (20%), and Waiting Time (10%), with justified reviewer overrides.
4. **Hotspot Intelligence** — Geospatial clustering on OpenStreetMap to identify recurring infrastructure failures.
5. **Citizen-Verified Closure** — Cases only close after the reporting citizen confirms the repair—or reopens it with a reason.
6. **Before-and-After AI Verification** — Side-by-side and draggable slider comparison of repair evidence.
7. **Intelligent Department Routing** — Tracks municipal divisions, active workers, SLA deadlines, and resolution rates.
8. **Digital Audit Trail** — Chronological, read-only log of all status transitions, overrides, and verifications.

---

## Tech Stack

- **Frontend:** Next.js 16 (App Router), TypeScript (strict), Tailwind CSS, Lucide React, Recharts, Leaflet / OpenStreetMap, React Hook Form, Zod, TanStack Query, Framer Motion, Sonner
- **Backend & Database:** Next.js API Route Handlers (`backend/api/`), PostgreSQL / Supabase (`backend/supabase/`)

---

## Project Structure

```text
CivicTrace/
├── frontend/                  # Next.js App Router frontend
│   ├── app/                   # Pages (public, auth, citizen, admin, worker)
│   ├── components/            # Reusable UI, layout, maps, AI & evidence components
│   ├── lib/                   # Typed API client, auth context, constants, utils
│   ├── types/                 # Shared TypeScript interfaces
│   └── public/                # Static assets
├── backend/                   # Backend API & database
│   ├── api/                   # REST API route handlers
│   └── supabase/              # PostgreSQL schema migrations & seed SQL
└── README.md
```

---

## Getting Started

### 1. Run the Frontend (Demo Mode)

Demo Mode is enabled automatically when `NEXT_PUBLIC_API_BASE_URL` is not set, allowing immediate exploration of all four portals.

```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. Visit `/login` to use the quick Demo Mode sign-in buttons for **Citizen**, **Gov Admin**, or **Field Worker**.

### 2. Connect Live Supabase / Backend (Optional)

1. Run `backend/supabase/migrations/001_initial_schema.sql` and `backend/supabase/seed.sql` in your Supabase SQL Editor.
2. Create `frontend/.env.local`:

```env
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

---

## Verification

- `npx tsc --noEmit` — Passed with 0 errors
- `npm run build` (in `frontend/`) — Passed with 0 errors across all 20 routes

---

*Prototype developed for a 10-hour national-level hackathon. Not an official government portal.*
