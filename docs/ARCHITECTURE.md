# How it fits together

| Neon service | Used for | Code |
| --- | --- | --- |
| Postgres | catalogue, carts, orders | `src/db/`, `src/lib/catalog.ts`, `src/lib/orders.ts` |
| Data API | read-only catalogue over HTTPS (used by Build your corner) | `src/lib/data-api.ts`, `GET /api/catalogue` |
| Auth | sign up, sign in, admin role | `src/lib/auth/`, `src/app/api/auth/`, `src/app/account/` |
| Object Storage | product pictures (public bucket), invoices (private `assets` bucket) | `src/lib/storage.ts`, `POST /api/products`, `src/app/api/orders/[id]/invoice/` |
| Functions | delivery fee and time by pincode | `functions/shop-api.ts`, `src/lib/delivery.ts` |
| Realtime | live stock on product pages | `src/lib/stock.ts`, `src/components/live-stock.tsx` |
| AI Gateway | shop assistant | `src/lib/assistant.ts` (Claude first; falls back to `src/lib/suggest.ts`), `src/app/assistant/` |

`neon.ts` declares the services. `neon deploy` applies it.

Folders: `src/app` pages and API routes, `src/components` browser components, `src/lib` server logic,
`src/types` shared types, `scripts` seed, admin and test scripts, `drizzle` migrations, `docs` these files.

The app checks sign-in and the admin role in each API route. Admin pages (`src/app/admin/`) check the
role on the server before reading any data.
