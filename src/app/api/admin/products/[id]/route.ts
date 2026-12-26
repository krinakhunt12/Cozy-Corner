import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";
import { refuseNonAdmin } from "@/lib/auth/session";
import { toView } from "@/lib/catalog";
import { fail } from "@/lib/http";
import { saveProductImage } from "@/lib/product-image";
import { deleteImage } from "@/lib/storage";
import { editProductSchema } from "@/types";

type Context = RouteContext<"/api/admin/products/[id]">;

async function find(context: Context) {
  const id = Number((await context.params).id);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  const [row] = await db.select().from(products).where(eq(products.id, id));
  return row ?? null;
}

/** Removes a photo nothing points at any more. A failure only leaves an unused file behind. */
const discard = (key: string) => deleteImage(key).catch((error) => console.error("Could not delete image", key, error));

/** Multipart form with the product fields, `stockWas`, and an optional new `image`. */
export async function PATCH(request: Request, context: Context) {
  const refused = await refuseNonAdmin(request);
  if (refused) return refused;
  const current = await find(context);
  if (!current) return fail(404, "Product not found");

  const form = await request.formData().catch(() => null);
  if (!form) return fail(400, "Expected a form upload");
  const parsed = editProductSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(400, `${parsed.error.issues[0].path.join(".")}: ${parsed.error.issues[0].message}`);
  const { stockWas, ...fields } = parsed.data;

  let imageKey = current.imageKey;
  const file = form.get("image");
  if (file instanceof File && file.size > 0) {
    const saved = await saveProductImage(file, `${current.slug}-${crypto.randomUUID().slice(0, 8)}`);
    if (saved.error !== undefined) return fail(saved.status, saved.error);
    imageKey = saved.key;
  }

  const [row] = await db
    .update(products)
    .set({ ...fields, imageKey })
    .where(and(eq(products.id, current.id), eq(products.stock, stockWas)))
    .returning();
  if (!row) {
    if (imageKey !== current.imageKey) await discard(imageKey);
    return fail(409, "The stock changed while you were editing. Reload the page and try again");
  }
  if (imageKey !== current.imageKey) await discard(current.imageKey);
  return Response.json(toView(row));
}

/** Past orders keep the item's name and price; open carts simply lose the line. */
export async function DELETE(request: Request, context: Context) {
  const refused = await refuseNonAdmin(request);
  if (refused) return refused;
  const current = await find(context);
  if (!current) return fail(404, "Product not found");
  await db.delete(products).where(eq(products.id, current.id));
  await discard(current.imageKey);
  return Response.json({ deleted: current.id });
}
