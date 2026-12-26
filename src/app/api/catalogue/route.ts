import { connection } from "next/server";
import { listCatalogue } from "@/lib/data-api";
import { fail } from "@/lib/http";

/** Public catalogue served from the Neon Data API. */
export async function GET() {
  await connection();
  try {
    return Response.json(await listCatalogue());
  } catch (error) {
    console.error("Catalogue failed", error);
    return fail(502, "The catalogue is unavailable right now");
  }
}
