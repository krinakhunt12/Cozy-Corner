import { getUser } from "@/lib/auth/session";
import { crossOrigin, fail } from "@/lib/http";
import { changeOrderStatus, CheckoutError } from "@/lib/orders";

/** A customer cancels their own order before the shop confirms it. */
export async function DELETE(request: Request, { params }: RouteContext<"/api/orders/[id]">) {
  if (crossOrigin(request)) return fail(403, "Cross-origin request refused");
  const user = await getUser();
  if (!user) return fail(401, "Please sign in");
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) return fail(404, "Order not found");
  try {
    await changeOrderStatus(id, "cancelled", user.id);
    return Response.json({ id, status: "cancelled" });
  } catch (error) {
    if (error instanceof CheckoutError) return fail(error.status, error.message);
    console.error("Cancel failed", error);
    return fail(500, "Could not cancel the order");
  }
}
