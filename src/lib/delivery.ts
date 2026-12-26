import "server-only";
import { functionBaseUrl } from "@neon/env";
import type { DeliveryQuote } from "@/types";

/** Delivery pricing lives in the Neon Function (functions/shop-api.ts). */
export async function quoteDelivery(subtotal: number, pincode: string): Promise<DeliveryQuote> {
  const url = new URL(`${functionBaseUrl("shopapi")}/quote`);
  url.search = new URLSearchParams({ subtotal: String(subtotal), pincode }).toString();
  const res = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`Delivery quote failed with status ${res.status}`);
  return res.json();
}
