import "server-only";
import { createRealtime } from "@neon/realtime/server";
import { drizzleAdapter } from "@neon/realtime-drizzle";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import type { StockQueryResponse } from "@/types";

/** Stock is public catalogue data, so any visitor may subscribe to one product's stock. */
export async function sealStockQuery(productId: number): Promise<StockQueryResponse> {
  const url = process.env.NEON_REALTIME_URL!;
  const realtime = createRealtime({
    secret: process.env.NEON_REALTIME_SECRET!,
    db: new URL(process.env.DATABASE_URL!).pathname.slice(1),
    adapter: drizzleAdapter(),
  });
  const query = db.select({ id: products.id, stock: products.stock }).from(products).where(eq(products.id, productId));
  return { url, query: await realtime.query(query).seal() };
}
