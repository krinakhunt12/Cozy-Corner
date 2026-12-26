import { desc, eq } from "drizzle-orm";
import { ActionButton } from "@/components/action-button";
import { db } from "@/db";
import { products, reviews } from "@/db/schema";
import { requireAdminPage } from "@/lib/auth/session";
import { date } from "@/lib/format";

export default async function AdminReviews() {
  await requireAdminPage();
  const rows = await db
    .select({ review: reviews, product: products.name })
    .from(reviews)
    .innerJoin(products, eq(products.id, reviews.productId))
    .orderBy(desc(reviews.id))
    .limit(100);

  return (
    <div className="space-y-4">
      <h1 className="text-3xl">Reviews</h1>
      {rows.length === 0 && <p>No reviews yet. Customers can write one after their order is delivered.</p>}
      <ul className="space-y-3">
        {rows.map(({ review, product }) => (
          <li key={review.id} className="card space-y-2 text-sm">
            <p><strong>{product}</strong> · {review.rating}/5 · {review.author} <span className="text-walnut/60">{date(review.createdAt)}</span></p>
            <p className="whitespace-pre-wrap">{review.body}</p>
            <ActionButton url={`/api/admin/reviews/${review.id}`} method="DELETE" confirm="Remove this review?" className="btn-outline">Remove</ActionButton>
          </li>
        ))}
      </ul>
    </div>
  );
}
