# GlobalEstate / Roomly Pro

A high-end full-stack real estate marketplace for India covering affordable rooms & PGs, land & plots, and billionaire luxury estates — all in one platform.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/globalestate run dev` — run the frontend (port 19705)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite + Tailwind CSS + Shadcn UI + Wouter + Framer Motion
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contract)
- `lib/db/src/schema/` — Drizzle DB schema (users, listings, reviews, bookings, boosts, revenue, activity)
- `artifacts/api-server/src/routes/` — Express route handlers (auth, listings, boosts, reviews, bookings, admin, chat)
- `artifacts/globalestate/src/pages/` — Frontend pages
- `artifacts/globalestate/src/context/` — Auth + i18n context

## Architecture decisions

- Contract-first API: OpenAPI spec → Orval codegen → React Query hooks. Frontend never writes raw fetch calls.
- Route ordering in Express: Specific named routes (trending, featured, stats) registered before parameterized `/:id` route to avoid Express matching conflicts.
- Auth simulation: JWT-like token is base64(userId:timestamp), decoded server-side. No real JWT library needed for the prototype.
- Commission calculated server-side and stored on listing at acceptance time.
- AI chatbot uses a keyword-matched knowledge base on the server (no external LLM API needed).

## Product

- **3 Marketplace Categories**: Affordable Rooms & PGs, Land & Real Estate, Billionaire Luxury Estates
- **Auth**: Google login + Mobile OTP simulation → Profile setup with purpose selection
- **Dynamic Commission**: FREE for rooms under ₹8k/month; 3–8% tiered for land/luxury
- **AI Trending Boost**: ₹1,000 flat fee pins listing to trending for 70 days
- **Seller Dashboard**: Listing management, bookings, boost controls
- **Admin Dashboard**: Revenue tracking, user stats, activity feed
- **AI Chatbot**: Floating assistant with keyword-matched real estate Q&A
- **Multilingual**: English, Hindi, Chinese, French, Spanish, Arabic (with RTL support)
- **Dark/Light Mode**: Full theme support via CSS variables

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `pnpm --filter @workspace/api-spec run codegen` after changing `openapi.yaml`
- Always run `pnpm --filter @workspace/db run push` after changing schema files
- Express route order matters: `GET /listings/trending` must be registered before `GET /listings/:id`

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- Seed data: 5 users (IDs 1-5, admin is ID 3), 7 listings (IDs 1-7), boosts on listings 2, 6, 7
