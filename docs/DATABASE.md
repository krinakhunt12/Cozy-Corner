# How data is stored in Neon

## Where each thing lives

| Data | Stored in |
| --- | --- |
| Products, stock, carts, orders | Postgres, schema `public` |
| Accounts, passwords, sessions | Postgres, schema `neon_auth` (managed by Neon Auth, do not edit its structure) |
| Product pictures | Object Storage bucket `product-images`. The table keeps only the file's key. |

## Tables (defined in `src/db/schema.ts`)

| Table | Holds | Rules the database enforces |
| --- | --- | --- |
| `products` | name, slug, category, description, price, stock, image_key | price > 0, stock >= 0, unique slug |
| `cart_items` | user_id, product_id, quantity | one row per user and product, quantity > 0 |
| `orders` | user_id, delivery details, subtotal, delivery_fee, total, status | |
| `order_items` | order_id, product_id, name, unit_price, quantity | name and price are copied, so old orders do not change |

Money is whole rupees (integers).

## What happens when someone orders

All in one transaction (`src/lib/orders.ts`): the cart rows are removed, stock is reduced only if enough
is left, then the order and its items are inserted. If any step fails, nothing changes.

## Change the structure

1. Edit `src/db/schema.ts`.
2. `npm run db:generate` writes a SQL file in `drizzle/`. Read it.
3. `npm run db:migrate` applies it. Commit the `drizzle/` folder.

## Connections

The app uses the pooled `DATABASE_URL` with the `pg` driver and Drizzle. Migrations and scripts use
`DATABASE_URL_UNPOOLED`.

## Look at your data

In the Neon Console open your project and choose **Tables** or **SQL Editor**. Examples:

```sql
select id, name, price, stock from products order by id;
select id, full_name, total, status, created_at from orders order by id desc limit 20;
update orders set status = 'shipped' where id = 1;
```

There is no order-management screen yet, so change order status with SQL.

## Data API

Neon's Data API serves tables over HTTPS. Its web roles (`anonymous`, `authenticated`) may only **read
`products`** (see the `data_api_grants` migration). Carts and orders are closed to them.

Before granting access to any other table, add row level security policies, or every visitor with a token
could read all its rows. After changing tables or grants, run `neon data-api refresh-schema`.
