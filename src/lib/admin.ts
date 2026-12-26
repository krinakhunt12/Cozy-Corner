import "server-only";
import { desc, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { orderItems, orders } from "@/db/schema";
import type { OrderStatus, OrderWithItems } from "@/types";

// Callers must have passed requireAdminPage(): nothing here checks who is asking.

export async function listAllOrders(status?: OrderStatus, limit = 100): Promise<OrderWithItems[]> {
  const rows = await db
    .select()
    .from(orders)
    .where(status ? sql`${orders.status} = ${status}` : undefined)
    .orderBy(desc(orders.id))
    .limit(limit);
  if (rows.length === 0) return [];
  const items = await db.select().from(orderItems).where(inArray(orderItems.orderId, rows.map((o) => o.id)));
  return rows.map((order) => ({ ...order, items: items.filter((i) => i.orderId === order.id) }));
}

export async function getStats() {
  const { rows } = await db.execute<{ orders: number; open: number; value: number; delivered: number; customers: number }>(sql`
    select
      count(*)::int as orders,
      count(*) filter (where status in ('placed', 'confirmed', 'shipped'))::int as open,
      coalesce(sum(total) filter (where status <> 'cancelled'), 0)::float8 as value,
      coalesce(sum(total) filter (where status = 'delivered'), 0)::float8 as delivered,
      (select count(*)::int from neon_auth."user") as customers
    from orders
  `);
  return rows[0];
}

export async function listCustomers() {
  const { rows } = await db.execute<{ id: string; name: string; email: string; role: string | null; joined: string; orders: number; spent: number }>(sql`
    select u.id::text as id, u.name, u.email, u.role, u."createdAt" as joined,
      count(o.id)::int as orders,
      coalesce(sum(o.total) filter (where o.status <> 'cancelled'), 0)::float8 as spent
    from neon_auth."user" u
    left join orders o on o.user_id = u.id::text
    group by u.id
    order by u."createdAt" desc
    limit 200
  `);
  return rows;
}
