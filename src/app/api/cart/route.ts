import { and, eq } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/db";
import { cartItems, products } from "@/db/schema";
import { getUser } from "@/lib/auth/session";
import { getCart } from "@/lib/catalog";
import { crossOrigin, fail } from "@/lib/http";
import { cartUpdateSchema } from "@/types";

export async function GET() {
  await connection();
  const user = await getUser();
  if (!user) return fail(401, "Please sign in");
  return Response.json(await getCart(user.id));
}

/** Sets the quantity of one product; 0 removes it. */
export async function PUT(request: Request) {
  if (crossOrigin(request)) return fail(403, "Cross-origin request refused");
  const user = await getUser();
  if (!user) return fail(401, "Please sign in");
  const parsed = cartUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, "Invalid cart update");
  const { productId, quantity } = parsed.data;

  if (quantity === 0) {
    await db.delete(cartItems).where(and(eq(cartItems.userId, user.id), eq(cartItems.productId, productId)));
  } else {
    const [product] = await db.select({ stock: products.stock }).from(products).where(eq(products.id, productId));
    if (!product) return fail(404, "Product not found");
    if (quantity > product.stock) return fail(409, `Only ${product.stock} left in stock`);
    await db
      .insert(cartItems)
      .values({ userId: user.id, productId, quantity })
      .onConflictDoUpdate({ target: [cartItems.userId, cartItems.productId], set: { quantity } });
  }
  return Response.json(await getCart(user.id));
}
