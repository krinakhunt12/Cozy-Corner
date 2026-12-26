# How it fits together

| Neon service | Used for | Code |
| --- | --- | --- |
| Postgres | catalogue, carts, orders | `src/db/`, `src/lib/catalog.ts`, `src/lib/orders.ts` |
| Auth | sign up, sign in, admin role | `src/lib/auth/`, `src/app/api/auth/`, `src/app/account/` |
| Object Storage | product pictures | `src/lib/storage.ts`, `POST /api/products` |
| Functions | delivery fee and time by pincode | `functions/shop-api.ts`, `src/lib/delivery.ts` |
| Realtime | live stock on product pages | `src/lib/stock.ts`, `src/components/live-stock.tsx` |
| AI Gateway | shop assistant | `src/lib/assistant.ts`, `src/app/assistant/` |

`neon.ts` declares the services. `neon deploy` applies it.

Folders: `src/app` pages and API routes, `src/components` browser components, `src/lib` server logic,
`src/types` shared types, `scripts` seed, admin and test scripts, `drizzle` migrations, `docs` these files.

The app checks sign-in and the admin role in each API route. Pages hold no secrets.
