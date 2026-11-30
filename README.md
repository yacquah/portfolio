# yacquah.dev

Source code for [yacquah.dev](https://yacquah.dev), my personal software engineering portfolio.

**Stack:** Next.js (App Router) · TypeScript (strict) · Tailwind CSS · Motion · Vercel

## Running locally

```bash
npm install
cp .env.example .env.local   # optional for local dev; needed for contact form and GitHub data
npm run dev                  # http://localhost:3000
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run lint` | Lint with ESLint |
| `npm run typecheck` | Generate route types, then type-check |
