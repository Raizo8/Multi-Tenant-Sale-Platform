# Multi-Tenant Sales Platform — Frontend

## Language and stack

- Application code: TypeScript (`.ts` / `.tsx` files)
- UI library: React 19
- Framework: Next.js 16 (App Router)
- Styling: Tailwind CSS v4 (via `@import "tailwindcss"` in `src/app/globals.css`)

## Purpose

This frontend is the web UI for the multi-tenant sales platform. It runs in the browser and talks to the Express backend over HTTP using `fetch`, usually with a base URL from `NEXT_PUBLIC_BACKEND_API_URL` (see `src/config/env.ts`).

It is responsible for:

- marketing and landing content
- public contact forms
- admin sign-in and admin tools (businesses, users, contact requests)
- per-tenant sign-in and dashboards (products, sales; tenant dashboard embeds the AI chatbot against `/api/ai-assistant/ask`)

## npm scripts

From the `frontend` folder (see `package.json`):

- `npm run dev` — start the Next.js dev server (port 3002 in this project’s `package.json` script).
- `npm run build` — production build.
- `npm start` — run the production server (after `build`).
- `npm run lint` — run ESLint.
- `npm run test` — run Jest tests once.
- `npm run test:watch` — Jest in watch mode.
- `npm run test:coverage` — Jest with coverage report.
