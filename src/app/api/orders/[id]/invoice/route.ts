import { connection } from "next/server";
import { getUser } from "@/lib/auth/session";
import { fail } from "@/lib/http";
import { invoiceHtml } from "@/lib/invoice";
import { listOrders } from "@/lib/orders";
import { shareAsset } from "@/lib/storage";

/** Stores the invoice in the private bucket and redirects the owner to a short-lived signed link. */
export async function GET(_request: Request, { params }: RouteContext<"/api/orders/[id]/invoice">) {
  await connection();
  const user = await getUser();
  if (!user) return fail(401, "Please sign in");
  const id = Number((await params).id);
  // Looking only inside the signed-in user's orders means nobody can fetch someone else's invoice.
  const order = (await listOrders(user.id)).find((o) => o.id === id);
  if (!order) return fail(404, "Order not found");
  const url = await shareAsset(`invoices/${order.id}.html`, invoiceHtml(order), "text/html; charset=utf-8", `cozy-corner-${order.id}.html`);
  return new Response(null, { status: 303, headers: { Location: url, "Cache-Control": "no-store" } });
}
