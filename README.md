# Snip

A tiny URL shortener with click analytics, a full-stack project where I built and own both ends, a Python API and a React frontend talking to it, deployed as two separate live services.

🔗 **Live demo:** https://snip-sigma.vercel.app
🔌 **API:** https://snip-production-4693.up.railway.app

## Features

- Shorten a long URL into a short, shareable code
- Visiting a short link redirects to the original URL and logs a click
- Per-link stats: total clicks, last clicked, created date
- Delete links
- Automatically refreshes the list when you return to the tab, no manual reload needed

## Stack

- **Backend:** Python, FastAPI, SQLAlchemy, SQLite
- **Frontend:** React, Tailwind CSS, React Router
- **No TanStack Query, on purpose**, see below
- **Hosted:** frontend on Vercel, backend on Railway, as two independently deployed services

## Why no TanStack Query here

Theia, my other project, uses TanStack Query because it's read-heavy against a third-party API, with genuinely reusable, cacheable queries. This app is the opposite shape, almost every screen exists to trigger a mutation, shorten a link, delete a link, and immediately reflect the result. There's little benefit to caching data I just created myself seconds ago, so `hooks/useLinks.js` is a hand-rolled `useEffect`/`useState` hook instead, mirroring the shape of Theia's `useProducts` hook so the two are directly comparable.

## A couple of honest notes

- The short link uses Railway's own domain, so it isn't actually short in the traditional sense, a real shortener service pays for a short custom domain, which felt unnecessary for a portfolio project.
- The click count only updates live when you switch back to the tab after clicking a link, not continuously in the background, true real-time updates would need polling or a persistent connection, which this app deliberately keeps simple.

## Run locally

Backend:
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```
