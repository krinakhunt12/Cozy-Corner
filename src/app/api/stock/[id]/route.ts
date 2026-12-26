import { connection } from "next/server";
import { fail } from "@/lib/http";
import { sealStockQuery } from "@/lib/stock";

/** Returns a sealed live query for one product's stock (Neon Realtime). */
export async function GET(_request: Request, { params }: RouteContext<"/api/stock/[id]">) {
  await connection();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) return fail(400, "Invalid product id");
  return Response.json(await sealStockQuery(id), { headers: { "Cache-Control": "no-store" } });
}
