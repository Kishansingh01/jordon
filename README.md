# Personal Finance Tracker

Phase 1 foundation for a Next.js App Router + PostgreSQL + Prisma personal finance application.

## Setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL` and `AUTH_SECRET`.
2. Install dependencies with `npm install`.
3. Run `npm run prisma:generate`.
4. Create the database schema with `npm run prisma:migrate -- --name init`.
5. Start the app with `npm run dev`.

## Included in this scaffold

- Next.js App Router project structure
- Prisma schema for users, income sources, expense categories, transactions, and budget goals
- Custom email/password auth routes
- Login, registration, profile, logout, and session lookup endpoints
- Minimal dashboard and auth pages
