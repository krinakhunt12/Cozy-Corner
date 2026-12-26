import { connection } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { refuseNonAdmin } from "@/lib/auth/session";
import { listProducts, toView } from "@/lib/catalog";
import { fail } from "@/lib/http";
import { saveProductImage } from "@/lib/product-image";
import { newProductSchema } from "@/types";

export async function GET() {
  await connection();
  return Response.json(await listProducts());
}

/** Admin only: multipart form with the product fields and an `image` file. */
export async function POST(request: Request) {
  const refused = await refuseNonAdmin(request);
  if (refused) return refused;

  const form = await request.formData().catch(() => null);
  if (!form) return fail(400, "Expected a form upload");
  const parsed = newProductSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(400, `${parsed.error.issues[0].path.join(".")}: ${parsed.error.issues[0].message}`);
  const file = form.get("image");
  if (!(file instanceof File) || file.size === 0) return fail(400, "Choose a product photo");

  const suffix = crypto.randomUUID().slice(0, 8);
  const slug = `${parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item"}-${suffix}`;
  const saved = await saveProductImage(file, slug);
  if (saved.error !== undefined) return fail(saved.status, saved.error);
  const imageKey = saved.key;
  const [row] = await db.insert(products).values({ ...parsed.data, slug, imageKey }).returning();
  return Response.json(toView(row), { status: 201 });
}
