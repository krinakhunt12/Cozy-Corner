# API

Types are in `src/types/`. Errors are `{ "error": string }` (`ApiError`). Signed-in routes use the
session cookie, and writes are refused from other origins.

| Method and path | Who | Body | Returns |
| --- | --- | --- | --- |
| `/api/auth/*` | anyone | Neon Auth (Better Auth) | sessions |
| `GET /api/products` | anyone | | `ProductView[]` |
| `GET /api/catalogue` | anyone | | `ProductView[]`, read through the Neon Data API |
| `POST /api/products` | admin | form: name, category, description, price, stock, image | `ProductView` (201) |
| `PATCH /api/admin/products/{id}` | admin | form: product fields, stockWas, optional image | `ProductView` (409 if stock changed) |
| `DELETE /api/admin/products/{id}` | admin | | `{ deleted }` |
| `PATCH /api/admin/orders/{id}` | admin | `{ status }` | `{ id, status }` (409 if not allowed) |
| `DELETE /api/orders/{id}` | order owner, while `placed` | | `{ id, status }`, stock returned |
| `GET, PUT /api/wishlist` | signed in | PUT: `{ productId, saved }` | `ProductView[]` / same as body |
| `GET, POST /api/reviews` | signed in; POST needs a delivered order | `{ productId, rating, body }` | `{ canReview }` / 201 |
| `POST /api/enquiries` | anyone | `{ name, email, message }` | 201 |
| `PATCH, DELETE /api/admin/enquiries/{id}` | admin | | `{ id }` |
| `DELETE /api/admin/reviews/{id}` | admin | | `{ id }` |
| `GET /api/cart` | signed in | | `CartResponse` |
| `PUT /api/cart` | signed in | `CartUpdate` (quantity 0 removes) | `CartResponse` |
| `GET /api/orders` | signed in | | `OrderWithItems[]` |
| `POST /api/orders` | signed in | `CheckoutInput` | `CheckoutResponse` (201) |
| `GET /api/orders/{id}/invoice` | order owner | | 303 to a signed download link (5 minutes) |
| `GET /api/delivery?subtotal=&pincode=` | anyone | | `DeliveryQuote` |
| `GET /api/stock/{productId}` | anyone | | `StockQueryResponse` |
| `POST /api/assistant` | signed in | `{ messages }` (up to 12, newest from the customer) | `AssistantResponse` |

The Neon Function `shopapi` (`functions/shop-api.ts`) has public read-only routes `GET /health` and
`GET /quote?subtotal=&pincode=`. Find its address with `neon functions get shopapi`.

## Types

- `src/types/catalog.ts`: database row types, derived from the schema so they cannot drift
- `src/types/api.ts`: response shapes
- `src/types/schemas.ts`: Zod checks for browser input, and the input types inferred from them
