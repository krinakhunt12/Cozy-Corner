import { connection } from "next/server";
import { getUser } from "@/lib/auth/session";
import { crossOrigin, fail } from "@/lib/http";
import { CheckoutError, listOrders, placeOrder } from "@/lib/orders";
import { checkoutSchema } from "@/types";

export async function GET() {
  await connection();
  const user = await getUser();
  if (!user) return fail(401, "Please sign in");
  return Response.json(await listOrders(user.id));
}

export async function POST(request: Request) {
  if (crossOrigin(request)) return fail(403, "Cross-origin request refused");
  const user = await getUser();
  if (!user) return fail(401, "Please sign in");
  const parsed = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, parsed.error.issues[0].message);
  try {
    return Response.json(await placeOrder(user.id, parsed.data), { status: 201 });
  } catch (error) {
    if (error instanceof CheckoutError) return fail(error.status, error.message);
    console.error("Checkout failed", error);
    return fail(500, "Checkout failed. Please try again");
  }
}
