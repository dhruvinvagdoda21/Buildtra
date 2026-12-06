# BUILDTRA Deployment Guide

BUILDTRA is built as a unified **Next.js App Router** full-stack application:
- **Frontend:** `src/app/` (pages, dashboards, components)
- **Backend APIs:** `src/app/api/` (auth, projects, AI engines, professionals, bookings, messages, admin)
- **Database:** `prisma/schema.prisma` (currently configured for local SQLite `file:./dev.db`; switch `provider` to `"postgresql"` for production)

## Recommended Deployment (Vercel — Frontend + Backend Together)
1. Push this repository to GitHub.
2. Import the project in [Vercel](https://vercel.com).
3. Add environment variables from `.env.example` (`DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`).
4. For production, use a managed PostgreSQL database (e.g. **Neon** or **Supabase**) and set `provider = "postgresql"` in `prisma/schema.prisma`.
5. Deploy — Vercel automatically serves both the frontend pages and `/api/*` backend routes.
