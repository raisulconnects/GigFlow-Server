# GigFlow Backend

REST API for **GigFlow**, a freelance service marketplace where sellers list services and clients place orders, leave reviews, and build wishlists.

- **Stack:** Node.js, TypeScript, Express 5, Prisma ORM 7 (PostgreSQL / Supabase), Zod, JWT
- **Runtime:** TypeScript run directly via `tsx` in development; compiled to CommonJS for production
- **Docs:** Interactive Swagger UI at `/api/docs`

---

## Feature Overview

| Area | Endpoints |
| --- | --- |
| Auth | register, login, refresh, logout, me (JWT access + rotating HTTP-only refresh cookie) |
| Users | public profiles, update profile, admin list/soft-delete |
| Categories | public list, admin CRUD |
| Services | public list/search, seller create/update/status, soft-delete |
| Orders | client create, status workflow (seller/admin), cancel, soft-delete |
| Reviews | clients review completed orders, update/soft-delete own reviews |
| Wishlist | add/list/remove saved services |

All list endpoints support pagination (`page`, `limit`, max 50) and return a consistent envelope:

```json
{ "success": true, "message": "...", "data": { ... }, "meta": { "page": 1, "limit": 10, "total": 3, "totalPages": 1 } }
```

Errors use the same envelope with `error.code` and an optional `error.fields` map (validation).

---

## Requirements

- Node.js 18+ (tested with Node 22)
- PostgreSQL (local, Docker, or Supabase)

---

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Create environment config
cp .env.example .env
#  -> fill in DATABASE_URL (pooled) and DIRECT_URL (direct, for migrations)

# 3. Generate the Prisma client and apply migrations
npm run prisma:generate
npm run prisma:migrate

# 4. Seed demo data (optional)
npm run prisma:seed
```

### Env variables

See [`.env.example`](.env.example) for all options. Key ones:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | Supabase/Postgres **pooled** connection string (app runtime) |
| `DIRECT_URL` | Supabase **direct** connection string (Prisma Migrate / seeds) |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Random secrets, 16+ chars |
| `REFRESH_COOKIE_SECURE` | `true` in production (HTTPS only cookies) |
| `CLIENT_URL` | Comma-separated allowed CORS origins |
| `AUTH_RATE_LIMIT_WINDOW_MS` / `AUTH_RATE_LIMIT_MAX` | Rate limit on auth endpoints |

Generate secrets with: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

---

## Running

```bash
npm run dev        # watch mode (tsx)
npm run build      # compile to dist/
npm start          # run compiled dist/server.js
```

- Health check: `GET /health`
- API docs: `http://localhost:5000/api/docs`
- Raw OpenAPI spec: `GET /api/docs/swagger.json`

### Seed accounts

`npm run prisma:seed` creates demo data. All seeded users share the password `Password@123`:

| Role | Email |
| --- | --- |
| Admin | `admin@gigflow.test` |
| Seller | `jane@seller.test` |
| Seller | `mark@seller.test` |
| Client | `alex@client.test` |
| Client | `sarah@client.test` |

---

## Project Structure

```
prisma/
  schema.prisma        # data model
  seed.ts              # demo data
  migrations/          # SQL migrations
src/
  app.ts               # express app assembly (security, middleware, docs)
  server.ts            # bootstrap + graceful shutdown
  config/env.ts        # validated env config (zod)
  routes/              # HTTP routers
  controllers/         # request handling
  services/            # business logic
  schemas/             # zod validation schemas
  middlewares/         # auth, role, validate, error, not-found
  lib/                 # prisma, jwt, refresh tokens, cookies
  utils/               # responses, pagination, slugify, etc.
  docs/swagger.ts      # OpenAPI 3.1 spec
  types/               # shared types + express augmentation
```

---

## API Flow Example

```bash
# 1. Login (sets the gigflow_refresh HTTP-only cookie)
curl -i -c cookies.txt -H "Content-Type: application/json" \
  -d '{"email":"alex@client.test","password":"Password@123"}' \
  http://localhost:5000/api/v1/auth/login

# 2. Use the access token
curl -H "Authorization: Bearer <accessToken>" http://localhost:5000/api/v1/wishlist

# 3. Refresh
curl -i -b cookies.txt -c cookies.txt -X POST http://localhost:5000/api/v1/auth/refresh

# 4. Logout (revokes the refresh token)
curl -i -b cookies.txt -c cookies.txt -X POST http://localhost:5000/api/v1/auth/logout
```

---

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Run with hot reload |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled build |
| `npm run typecheck` | Type-check without emitting |
| `npm run prisma:migrate` | Create/apply migrations (dev) |
| `npm run prisma:deploy` | Apply migrations (prod) |
| `npm run prisma:seed` | Seed demo data |
| `npm run prisma:studio` | Browse the database |

---

## Deployment Notes

- Host on a Node runtime (Render, Railway, Fly, Vercel) with PostgreSQL (Supabase recommended).
- Set `NODE_ENV=production`, `REFRESH_COOKIE_SECURE=true`, and your deployed API URL in `API_BASE_URL`.
- Run migrations with `npm run prisma:deploy`.
- The Prisma adapter uses the pooled `DATABASE_URL` at runtime; keep the pooler query params from Supabase.

---

## License

ISC
