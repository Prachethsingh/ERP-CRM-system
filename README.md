# Mini ERP + CRM Operations Portal

[![Live Demo](https://img.shields.io/badge/Live%20Demo-mini--erp--crm--ruddy--six.vercel.app-emerald?style=for-the-badge&logo=vercel)](https://mini-erp-crm-ruddy-six.vercel.app)
[![GitHub Repo](https://img.shields.io/badge/GitHub-Prachethsingh%2FERP--CRM--system-blue?style=for-the-badge&logo=github)](https://github.com/Prachethsingh/ERP-CRM-system)
[![React](https://img.shields.io/badge/React-TypeScript-61dafb?style=for-the-badge&logo=react)](https://react.dev/)
[![Three.js](https://img.shields.io/badge/Three.js-3D%20UI-000000?style=for-the-badge&logo=threedotjs)](https://threejs.org/)

A small ERP/CRM system for a wholesale/distribution company — customers, products/stock, and sales challans, with role-based access for Sales, Warehouse, and Accounts teams.

![Dashboard with animated 3D orbit scene](docs/images/dashboard.jpg)

![Login page with 3D orbit backdrop](docs/images/login.jpg)

## Tech Stack

- **Backend:** Node.js, TypeScript, Express, Prisma ORM, PostgreSQL, JWT auth, Zod validation
- **Frontend:** React, TypeScript, Tailwind CSS, React Router, Vite, Three.js (animated 3D orbit scene)
- **Design:** Warm paper system — cream, sage, terracotta, mustard; ink borders, hard offset shadows, Fraunces + Public Sans. No glassmorphism, no gradients.
- **Deployment:** Live demo on Vercel (demo mode, see below). Full-stack free-tier path: Neon (Postgres), Railway (backend), Vercel (frontend). Docker Compose included for any VPS/AWS deployment.

## Interface

- **3D orbit scene (Three.js)** — the business as a small solar system: a stack of warehouse crates at the centre, customers/products/challans orbiting on tilted rings with parcels drifting along the paths, ink threads tying nodes to the hub, dust motes, mouse parallax. Full-screen behind the login, hero band on the Dashboard. Pauses when the tab is hidden and respects `prefers-reduced-motion`.
- **Animation layer** — staggered entrances, animated count-up dashboard stats, hover lift/tilt, button press physics, table row stagger, modal pop-in, mobile top bar + horizontal nav.

## Live Demo (no backend needed)

**https://mini-erp-crm-ruddy-six.vercel.app** — credentials prefilled, click Sign in. Sample data runs entirely in the browser; changes reset on reload.

Demo mode is built into the frontend: with `VITE_DEMO_MODE=true`, the API layer answers from a seeded in-memory store (8 customers, 8 products, 7 challans; dashboard stats derived from the store so they always agree). Mutations really mutate — confirming a challan decrements stock, cancelling restocks. Run it locally:

```bash
cd frontend
VITE_DEMO_MODE=true npm run dev
```

The Vercel deployment uses root directory `frontend` with `VITE_DEMO_MODE=true` and auto-deploys from `main`.

## Modules

- **Auth & RBAC** — JWT login, 4 roles: `ADMIN`, `SALES`, `WAREHOUSE`, `ACCOUNTS`, each with different route permissions.
- **Customers (CRM)** — CRUD, search + pagination, lead/active/inactive status, follow-up notes.
- **Products & Inventory** — CRUD, SKU tracking, low-stock alerts, manual stock movement log (IN/OUT).
- **Sales Challans** — Draft → Confirm → Cancel workflow. Confirming validates stock availability for every line item inside a DB transaction, then decrements inventory and logs the movement. Cancelling a confirmed challan restores stock.
- **Dashboard** — Role-specific widgets (Admin sees everything; Sales sees leads/challans; Warehouse sees stock/pending challans; Accounts sees revenue).

## Project Structure

```
mini-erp-crm/
├── backend/            Express + TypeScript + Prisma API
├── frontend/           React + TypeScript + Tailwind admin UI
├── docker-compose.yml         Local dev (Postgres + backend + frontend)
├── docker-compose.prod.yml    Production compose (for a VPS/EC2)
├── .github/workflows/deploy.yml   CI/CD to Railway + Vercel
└── postman/collection.json    API collection
```

## Local Setup

### Option A — Docker Compose (recommended, one command)

```bash
docker-compose up --build
```

This starts Postgres, runs migrations, seeds test users, and starts both servers.

- Frontend: http://localhost:5173
- Backend: http://localhost:3000
- Postgres: localhost:5432

### Option B — Manual

```bash
# 1. Start Postgres yourself, or run: docker run -d -p 5432:5432 -e POSTGRES_USER=erp -e POSTGRES_PASSWORD=erp123 -e POSTGRES_DB=mini_erp postgres:15-alpine

# 2. Backend
cd backend
cp .env.example .env      # edit DATABASE_URL if needed
npm install
npx prisma migrate dev
npm run seed
npm run dev                # http://localhost:3000

# 3. Frontend (new terminal)
cd frontend
cp .env.example .env
npm install
npm run dev                # http://localhost:5173
```

## Test Credentials

All seeded with password `Password123!`

| Role      | Email               |
|-----------|----------------------|
| Admin     | admin@test.com       |
| Sales     | sales@test.com       |
| Warehouse | warehouse@test.com   |
| Accounts  | accounts@test.com    |

## Environment Variables

**backend/.env**
```
DATABASE_URL="postgresql://erp:erp123@localhost:5432/mini_erp"
JWT_SECRET="dev-secret-change-in-prod-min-32-characters"
JWT_EXPIRES_IN="1d"
NODE_ENV="development"
PORT=3000
CORS_ORIGIN="http://localhost:5173"
```

**frontend/.env**
```
VITE_API_BASE_URL=http://localhost:3000
# VITE_DEMO_MODE=true   # standalone demo with seeded in-browser data (used by the Vercel live demo)
```

## Deployment (Free-Tier Path)

> The current live demo (https://mini-erp-crm-ruddy-six.vercel.app) is frontend-only: Vercel project with root directory `frontend` and `VITE_DEMO_MODE=true`, auto-deploying from `main`. The steps below deploy the full stack with a real backend and database.

1. **Database — Neon**
   - Create a project at https://neon.tech, copy the connection string (append `?sslmode=require`).
   - Run `DATABASE_URL="<neon-url>" npx prisma migrate deploy` from `backend/`.

2. **Backend — Railway**
   - Push this repo to GitHub, then "Deploy from GitHub repo" on Railway, root = `backend`.
   - Set env vars: `DATABASE_URL`, `JWT_SECRET`, `NODE_ENV=production`, `PORT=3000`, `CORS_ORIGIN=<vercel-url>`.
   - Set the deploy command to run `npx prisma migrate deploy` before start.
   - Generate a public domain under Settings → Networking.

3. **Frontend — Vercel**
   - Import the repo, root directory = `frontend`, build command `npm run build`, output `dist`.
   - Set `VITE_API_BASE_URL` to the Railway backend URL.

4. **CI/CD** — `.github/workflows/deploy.yml` auto-deploys both on push to `main` once the Railway/Vercel secrets are added to the repo.

### Alternative: AWS / any VPS with Docker

```bash
DATABASE_URL=... JWT_SECRET=... VITE_API_BASE_URL=... CORS_ORIGIN=... \
  docker-compose -f docker-compose.prod.yml up -d --build
```

## API Testing

Import `postman/collection.json` into Postman. Log in first via `Auth → Login`, then copy the returned `token` into the collection's `token` variable — all other requests use `Authorization: Bearer {{token}}`.

Health check: `GET /api/health`

## Known Limitations

- No PDF invoice export yet (challans are recorded but not rendered as printable invoices).
- No image/attachment uploads for products or customers.
- Stock movement log shows the last 50 entries per product only (no pagination yet).
- No automated test suite included — manual verification via Postman collection.

## Business Logic Notes

- **Challan numbering:** auto-incremented as `CH-000001`, `CH-000002`, ...
- **Stock validation:** confirming a challan checks `currentStock >= quantity` for every line item before touching the database; if any item is short, the whole confirm is rejected with no partial writes (wrapped in a Prisma `$transaction`).
- **Cancelling a confirmed challan** restores the deducted stock and logs an `IN` movement referencing the cancellation.
- **Price/name snapshots:** challan line items store the product name, SKU, and unit price at the time of creation, so later product edits don't rewrite historical challans.
