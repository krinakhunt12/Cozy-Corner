import { connection } from "next/server";
import { quoteDelivery } from "@/lib/delivery";
import { fail } from "@/lib/http";
import { checkoutSchema } from "@/types";

/** Proxies the delivery quote from the Neon Function. */
export async function GET(request: Request) {
  await connection();
  const params = new URL(request.url).searchParams;
  const subtotal = Number(params.get("subtotal"));
  const pincode = checkoutSchema.shape.pincode.safeParse(params.get("pincode"));
  if (!Number.isSafeInteger(subtotal) || subtotal < 0 || !pincode.success) return fail(400, "Enter a 6-digit pincode");
  try {
    return Response.json(await quoteDelivery(subtotal, pincode.data));
  } catch (error) {
    console.error("Delivery quote failed", error);
    return fail(502, "Delivery pricing is unavailable right now");
  }
}
