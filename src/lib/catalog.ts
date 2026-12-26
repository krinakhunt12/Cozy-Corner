import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import type { CartResponse, Product, ProductView } from "@/types";
import { imageUrl } from "./storage";

export function toView({ id, slug, name, category, description, price, stock, imageKey }: Product): ProductView {
  return { id, slug, name, category, description, price, stock, imageUrl: imageUrl(imageKey) };
}

export async function listProducts(): Promise<ProductView[]> {
  const rows = await db.select().from(products).orderBy(asc(products.id));
  return rows.map(toView);
}

export async function findProduct(slug: string): Promise<ProductView | null> {
  const [row] = await db.select().from(products).where(eq(products.slug, slug));
  return row ? toView(row) : null;
}

export async function getCart(userId: string): Promise<CartResponse> {
  const rows = await db
    .select({ product: products, quantity: cartItems.quantity })
    .from(cartItems)
    .innerJoin(products, eq(products.id, cartItems.productId))
    .where(eq(cartItems.userId, userId))
    .orderBy(asc(products.id));
  const lines = rows.map((r) => ({ product: toView(r.product), quantity: r.quantity }));
  return { lines, subtotal: lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0) };
}
