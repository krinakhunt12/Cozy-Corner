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
