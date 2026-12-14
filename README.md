# Mini ERP + CRM Operations Portal

**Live demo:** https://mini-erp-crm-ruddy-six.vercel.app — animated 3D orbit UI, sample data in the browser, one-click demo sign-in (no backend needed for the demo; full stack runs via Docker below).

A small ERP/CRM system for a wholesale/distribution company — customers, products/stock, and sales challans, with role-based access for Sales, Warehouse, and Accounts teams.

## Tech Stack

- **Backend:** Node.js, TypeScript, Express, Prisma ORM, PostgreSQL, JWT auth, Zod validation
- **Frontend:** React, TypeScript, Tailwind CSS, React Router, Vite
- **Deployment:** Neon (Postgres), Railway (backend), Vercel (frontend) — all free tiers. Docker Compose included for any VPS/AWS deployment.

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
```

## Deployment (Free-Tier Path)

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
