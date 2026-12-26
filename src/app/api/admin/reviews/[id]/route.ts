import { eq } from "drizzle-orm";
import { db } from "@/db";
import { reviews } from "@/db/schema";
import { refuseNonAdmin } from "@/lib/auth/session";
import { fail } from "@/lib/http";

export async function DELETE(request: Request, { params }: RouteContext<"/api/admin/reviews/[id]">) {
  const refused = await refuseNonAdmin(request);
  if (refused) return refused;
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) return fail(400, "Invalid review");
  await db.delete(reviews).where(eq(reviews.id, id));
  return Response.json({ id });
}
