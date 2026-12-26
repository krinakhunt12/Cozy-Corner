import { eq } from "drizzle-orm";
import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { refuseNonAdmin } from "@/lib/auth/session";
import { fail } from "@/lib/http";

export async function PATCH(request: Request, { params }: RouteContext<"/api/admin/enquiries/[id]">) {
  const refused = await refuseNonAdmin(request);
  if (refused) return refused;
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) return fail(400, "Invalid enquiry");
  await db.update(enquiries).set({ handled: true }).where(eq(enquiries.id, id));
  return Response.json({ id });
}

export async function DELETE(request: Request, { params }: RouteContext<"/api/admin/enquiries/[id]">) {
  const refused = await refuseNonAdmin(request);
  if (refused) return refused;
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) return fail(400, "Invalid enquiry");
  await db.delete(enquiries).where(eq(enquiries.id, id));
  return Response.json({ id });
}
