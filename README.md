# Snip

A tiny URL shortener with click analytics, a full-stack project where I built and own both ends, a Python API and a React frontend talking to it, deployed as two separate live services backed by a hosted Postgres database.

🔗 **Live demo:** https://snip-sigma.vercel.app
🔌 **API:** https://snip-api-cby7.onrender.com ([interactive docs](https://snip-api-cby7.onrender.com/docs))

> The API runs on Render's free tier, which sleeps after 15 minutes without traffic. The first request after that can take up to a minute while it wakes up.

## Features

- Shorten a long URL into a short, shareable code
- Visiting a short link redirects to the original URL and logs a click
- Per-link stats: total clicks, last clicked, created date
- Delete links
- Automatically refreshes the list when you return to the tab, no manual reload needed

## Stack

- **Backend:** Python, FastAPI, SQLAlchemy
- **Database:** PostgreSQL on Supabase (SQLite for local development)
- **Frontend:** React, Tailwind CSS, React Router
- **No TanStack Query, on purpose**, see below
- **Hosted:** frontend on Vercel, backend on Render, database on Supabase, as three independently hosted services

## Why no TanStack Query here

Theia, my other project, uses TanStack Query because it's read-heavy against a third-party API, with genuinely reusable, cacheable queries. This app is the opposite shape, almost every screen exists to trigger a mutation, shorten a link, delete a link, and immediately reflect the result. There's little benefit to caching data I just created myself seconds ago, so `hooks/useLinks.js` is a hand-rolled `useEffect`/`useState` hook instead, mirroring the shape of Theia's `useProducts` hook so the two are directly comparable.

## Deployment

```text
Browser ──► Vercel (React frontend) ──► Render (FastAPI API) ──► Supabase (PostgreSQL)
```

| Part | Host | Settings |
|---|---|---|
| Frontend | Vercel | Root `frontend`, env var `VITE_API_URL` = the Render API URL (read at build time, so redeploy after changing it) |
| Backend | Render (free web service) | Root `backend`, build `pip install -r requirements.txt`, start `uvicorn main:app --host 0.0.0.0 --port $PORT` |
| Database | Supabase (free Postgres) | Connected through the **Session pooler**, which works over IPv4 |

Backend environment variables:

| Variable | Example |
|---|---|
| `DATABASE_URL` | `postgresql://postgres.<project-ref>:<password>@aws-1-ca-central-1.pooler.supabase.com:5432/postgres` |
| `ALLOWED_ORIGINS` | `https://snip-sigma.vercel.app` (comma-separated for more than one) |

The tables are created automatically when the API starts (`Base.metadata.create_all`), so a fresh database needs no manual setup. The backend moved from Railway with SQLite to Render with Supabase Postgres: Render's free disk is wiped on every restart, so the data needed to live in a real database.

## A couple of honest notes

- The short link uses Render's own domain, so it isn't actually short in the traditional sense, a real shortener service pays for a short custom domain, which felt unnecessary for a portfolio project.
- The click count only updates live when you switch back to the tab after clicking a link, not continuously in the background, true real-time updates would need polling or a persistent connection, which this app deliberately keeps simple.
- Free hosting means a cold start: the first request after the API has been idle is slow, every request after that is fast.

## Run locally

Backend:
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
uvicorn main:app --reload --port 8000
```

With the default `.env`, the backend uses a local SQLite file (`snip.db`). To use Postgres instead, set `DATABASE_URL` in `backend/.env` to your own connection string.

Frontend:
```bash
cd frontend
npm install
npm run dev
```

The frontend calls `http://127.0.0.1:8000` by default. Set `VITE_API_URL` in `frontend/.env.local` to point it somewhere else.
