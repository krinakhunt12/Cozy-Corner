import { connection } from "next/server";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { getUser } from "@/lib/auth/session";
import { crossOrigin, fail } from "@/lib/http";
import { hasReceived } from "@/lib/reviews";
import { reviewSchema } from "@/types";

/** Whether the signed-in customer may review this product. */
export async function GET(request: Request) {
  await connection();
  const user = await getUser();
  const productId = Number(new URL(request.url).searchParams.get("productId"));
  const canReview = Boolean(user) && Number.isSafeInteger(productId) && productId > 0 && (await hasReceived(user!.id, productId));
  return Response.json({ canReview });
}

/** Writes or replaces the customer's review of a product they have received. */
export async function POST(request: Request) {
  if (crossOrigin(request)) return fail(403, "Cross-origin request refused");
  const user = await getUser();
  if (!user) return fail(401, "Please sign in");
  const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, parsed.error.issues[0].message);
  const { productId, rating, body } = parsed.data;
  if (!(await hasReceived(user.id, productId))) return fail(403, "You can review a product once it has been delivered to you");
  const author = user.name.trim().split(/\s+/)[0] || "Customer"; // first name only, shown publicly
  await db
    .insert(reviews)
    .values({ userId: user.id, author, productId, rating, body })
    .onConflictDoUpdate({ target: [reviews.userId, reviews.productId], set: { author, rating, body } });
  return Response.json({ productId, rating }, { status: 201 });
}
