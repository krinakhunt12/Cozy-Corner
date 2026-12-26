import "server-only";
import type { ProductView } from "@/types";
import { imageUrl } from "./storage";

type Row = Omit<ProductView, "imageUrl"> & { image_key: string };

/** A short-lived token for the Data API's read-only `anonymous` role. */
async function anonymousToken() {
  const res = await fetch(`${process.env.NEON_AUTH_BASE_URL}/token/anonymous`, { cache: "no-store" });
  if (!res.ok) throw new Error(`Anonymous token failed with status ${res.status}`);
  return ((await res.json()) as { token: string }).token;
}

/** The catalogue, read over HTTPS through the Neon Data API instead of a database connection. */
export async function listCatalogue(): Promise<ProductView[]> {
  const url = `${process.env.NEON_DATA_API_URL}/products?select=id,slug,name,category,description,price,stock,image_key&order=id`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${await anonymousToken()}` }, cache: "no-store" });
  if (!res.ok) throw new Error(`Data API failed with status ${res.status}`);
  return ((await res.json()) as Row[]).map(({ image_key, ...product }) => ({ ...product, imageUrl: imageUrl(image_key) }));
}
