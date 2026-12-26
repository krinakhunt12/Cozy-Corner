import type { cartItems, orderItems, orders, products } from "@/db/schema";

export const CATEGORIES = ["Sofas", "Chairs", "Tables", "Beds", "Storage", "Lighting"] as const;
export type Category = (typeof CATEGORIES)[number];

/** Row types come straight from the Drizzle schema, so they cannot drift from the database. */
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type CartItem = typeof cartItems.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type OrderItem = typeof orderItems.$inferSelect;

export type ProductView = Omit<Product, "createdAt" | "imageKey"> & { imageUrl: string };
export type StockRow = { id: number; stock: number };

export const ORDER_STATUSES = ["placed", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Which status an order may move to next; delivered and cancelled are final. */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  placed: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};
