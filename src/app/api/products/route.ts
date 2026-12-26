import { connection } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { getUser, isAdmin } from "@/lib/auth/session";
import { listProducts, toView } from "@/lib/catalog";
import { crossOrigin, fail } from "@/lib/http";
import { uploadImage } from "@/lib/storage";
import { newProductSchema } from "@/types";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/** Trust the file's first bytes, not the type the browser claims. */
function sniffImage(bytes: Uint8Array) {
  const hex = Buffer.from(bytes.subarray(0, 12)).toString("hex");
  if (hex.startsWith("ffd8ff")) return { ext: "jpg", type: "image/jpeg" };
  if (hex.startsWith("89504e470d0a1a0a")) return { ext: "png", type: "image/png" };
  if (hex.startsWith("52494646") && hex.slice(16) === "57454250") return { ext: "webp", type: "image/webp" };
  return null;
}

export async function GET() {
  await connection();
  return Response.json(await listProducts());
}

/** Admin only: multipart form with the product fields and an `image` file. */
export async function POST(request: Request) {
  if (crossOrigin(request)) return fail(403, "Cross-origin request refused");
  const user = await getUser();
  if (!user) return fail(401, "Please sign in");
  if (!(await isAdmin(user.id))) return fail(403, "Only the shop admin can add products");

  const form = await request.formData().catch(() => null);
  if (!form) return fail(400, "Expected a form upload");
  const parsed = newProductSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return fail(400, `${parsed.error.issues[0].path.join(".")}: ${parsed.error.issues[0].message}`);
  const file = form.get("image");
  if (!(file instanceof File) || file.size === 0) return fail(400, "Choose a product photo");
  if (file.size > MAX_IMAGE_BYTES) return fail(413, "The photo must be 4 MB or smaller");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = sniffImage(bytes);
  if (!image) return fail(415, "Use a JPEG, PNG or WebP photo");

  const suffix = crypto.randomUUID().slice(0, 8);
  const slug = `${parsed.data.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "item"}-${suffix}`;
  const imageKey = `products/${slug}.${image.ext}`;
  await uploadImage(imageKey, bytes, image.type);
  const [row] = await db.insert(products).values({ ...parsed.data, slug, imageKey }).returning();
  return Response.json(toView(row), { status: 201 });
}
