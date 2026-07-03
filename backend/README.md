# Multi-Tenant Sales Platform — Backend

## Language

- Application code: TypeScript (`.ts` files compiled for Node.js)
- Runtime: Node.js with Express
- This document: English

---

## Purpose

This backend acts as the API and data layer for the multi-tenant sales platform.

It exposes HTTP endpoints that the Next.js frontend uses to:

- register businesses
- authenticate users per tenant
- manage products and sales
- handle admin operations
- process public contact requests
- ai chatbot communication

All business logic, validation, and database access are handled here.

---

## Modular monolithic architecture

The backend follows a modular monolith approach. Each feature lives in its own folder under:

```
src/modules/<feature>/
```

This keeps things organised and separated without needing multiple services.

Each module is usually split into five files (names may vary slightly):

| File              | Responsibility                        |
| ----------------- | ------------------------------------- |
| `*.types.ts`      | Defines types                         |
| `*.routes.ts`     | Defines routes (paths + HTTP methods) |
| `*.controller.ts` | Handles requests and responses        |
| `*.service.ts`    | Contains business logic               |
| `*.repository.ts` | Handles database queries              |

This setup keeps routing, logic, and data access clearly separated.

---

## How the backend talks to clients and the database

### Frontend ↔ Backend

- The Next.js app communicates with this service over HTTP (usually via `fetch`)
- Requests and responses use JSON
- Express parses requests using `express.json()`
- CORS is enabled in `app.ts` for `env.FRONTEND_URL` with `credentials: true`, allowing cookies or auth headers when needed

---

### Backend ↔ Database

- Uses PostgreSQL via the `pg` driver

- A shared connection pool is defined in `src/database/dataPool.ts`

- Configuration comes from environment variables:
  - `DB_HOST`
  - `DB_PORT`
  - `DB_USER`
  - `DB_PASSWORD`
  - `DB_NAME`

- `queryHelper(text, params?)` is used for parameterised queries

- All database access goes through repositories

- `dbConnection()` can be used at startup to verify the connection

---

## Features (by module)

| Area               | Mount path             | Role                                          |
| ------------------ | ---------------------- | --------------------------------------------- |
| Business           | `/api/business`        | Business (tenant) registration and management |
| User auth (tenant) | `/api/auth`            | Authentication for business users             |
| User               | `/api/user`            | User management                               |
| Products           | `/api/products`        | Product catalog CRUD                          |
| Sales              | `/api/sales`           | Sales operations                              |
| AI assistant       | `/api/ai-assistant`    | AI-related features                           |
| Admin auth         | `/api/admin`           | Admin authentication and actions              |
| Contact request    | `/api/contact-request` | Public contact submissions                    |

Exact endpoints (e.g. `POST /register`) are defined inside each module’s `*.routes.ts`.

---

## How routes are exposed (`src/app.ts`)

1. The `App` class creates the Express application and sets up:
   - middleware
   - routes
   - error handling

2. Inside `routes()`, each module is mounted like this:

```ts
this.app.use("/api/business", businessRoutes);
```

This means all routes defined in `business.routes.ts` are available under `/api/business`.

3. Some routes are defined directly:
   - `GET /health`
   - `GET /` (basic welcome response)

4. Any unknown route falls through to a 404 JSON response

---

## npm scripts

From the `backend` folder (see `package.json`):

- `npm run dev` — start the API with nodemon (auto-restart on changes).
- `npm run build` — compile TypeScript to `dist/`.
- `npm start` — run the compiled server from `dist/` (use after `build`).
- `npm run test` — run Jest tests once.
- `npm run test:watch` — Jest in watch mode.
- `npm run test:coverage` — Jest with coverage report.
