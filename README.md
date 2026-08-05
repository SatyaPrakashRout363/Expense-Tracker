# Expense Tracker

A full-stack personal expense tracker: React (Vite + Tailwind) frontend, Express + SQLite backend, JWT auth.

## Features
- Register/login (JWT), per-user data isolation
- Expense CRUD with category, payment method, notes, filtering & search
- Custom categories with color/icon
- Recurring expenses (weekly/monthly/yearly) that auto-generate new occurrences
- Income tracking and net balance
- Per-category monthly budgets with progress bars and over-budget warnings
- Dashboard with summary cards, category pie chart, 6-month trend bar chart
- Reports page with selectable month/date range
- CSV export of expenses
- Dark mode

## Setup

```bash
npm run install-all   # installs server + client dependencies
npm run dev            # runs API on :5000 and UI on :5173 concurrently
```

Then open http://localhost:5173, register an account, and start tracking.

The server reads config from `server/.env` (already created with a dev JWT secret; regenerate `JWT_SECRET` for any real deployment). Data is stored locally in `server/db/expense_tracker.db` (SQLite, gitignored).

## Database

Uses **SQLite** via Node's built-in `node:sqlite` module — a lightweight, open-source, embedded database with zero native dependencies (no separate DB server to install or run). Schema lives in `server/db/schema.sql` and is applied automatically on server start.

Convenience scripts (run from the repo root, or `--prefix server`):

| Command | What it does |
|---|---|
| `npm run db:reset` | Deletes the local `.db`/`.db-wal`/`.db-shm` files and recreates a fresh schema. Stop the server first — it holds the file open. |
| `npm run db:seed` | Seeds (or reuses) a demo account with sample expenses, income, and budgets. Prints the login credentials on completion. Override with `SEED_EMAIL`/`SEED_PASSWORD` env vars. |

## Project structure
```
server/   Express API, SQLite models, JWT auth, routes
client/   React app (Vite), Tailwind CSS, Recharts
```
