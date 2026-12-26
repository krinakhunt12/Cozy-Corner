import { refuseNonAdmin } from "@/lib/auth/session";
import { fail } from "@/lib/http";
import { changeOrderStatus, CheckoutError } from "@/lib/orders";
import { orderStatusSchema } from "@/types";

export async function PATCH(request: Request, { params }: RouteContext<"/api/admin/orders/[id]">) {
  const refused = await refuseNonAdmin(request);
  if (refused) return refused;
  const id = Number((await params).id);
  const parsed = orderStatusSchema.safeParse(await request.json().catch(() => null));
  if (!Number.isSafeInteger(id) || id <= 0 || !parsed.success) return fail(400, "Invalid status change");
  try {
    await changeOrderStatus(id, parsed.data.status);
    return Response.json({ id, status: parsed.data.status });
  } catch (error) {
    if (error instanceof CheckoutError) return fail(error.status, error.message);
    console.error("Status change failed", error);
    return fail(500, "Could not update the order");
  }
}
