import { and, desc, eq } from "drizzle-orm";
import { connection } from "next/server";
import { db } from "@/db";
import { products, wishlistItems } from "@/db/schema";
import { getUser } from "@/lib/auth/session";
import { toView } from "@/lib/catalog";
import { crossOrigin, fail } from "@/lib/http";
import { wishlistSchema } from "@/types";

export async function GET() {
  await connection();
  const user = await getUser();
  if (!user) return fail(401, "Please sign in");
  const rows = await db
    .select({ product: products })
    .from(wishlistItems)
    .innerJoin(products, eq(products.id, wishlistItems.productId))
    .where(eq(wishlistItems.userId, user.id))
    .orderBy(desc(wishlistItems.createdAt));
  return Response.json(rows.map((r) => toView(r.product)));
}

export async function PUT(request: Request) {
  if (crossOrigin(request)) return fail(403, "Cross-origin request refused");
  const user = await getUser();
  if (!user) return fail(401, "Please sign in");
  const parsed = wishlistSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, "Invalid wishlist update");
  const { productId, saved } = parsed.data;
  if (saved) {
    const [product] = await db.select({ id: products.id }).from(products).where(eq(products.id, productId));
    if (!product) return fail(404, "Product not found");
    await db.insert(wishlistItems).values({ userId: user.id, productId }).onConflictDoNothing();
  } else {
    await db.delete(wishlistItems).where(and(eq(wishlistItems.userId, user.id), eq(wishlistItems.productId, productId)));
  }
  return Response.json({ productId, saved });
}
