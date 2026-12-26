import "server-only";
import { uploadImage } from "./storage";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/** Trust the file's first bytes, not the type the browser claims. */
function sniffImage(bytes: Uint8Array) {
  const hex = Buffer.from(bytes.subarray(0, 12)).toString("hex");
  if (hex.startsWith("ffd8ff")) return { ext: "jpg", type: "image/jpeg" };
  if (hex.startsWith("89504e470d0a1a0a")) return { ext: "png", type: "image/png" };
  if (hex.startsWith("52494646") && hex.slice(16) === "57454250") return { ext: "webp", type: "image/webp" };
  return null;
}

/** Validates an uploaded photo and stores it, returning its key or the reason it was refused. */
export async function saveProductImage(file: File, name: string) {
  if (file.size > MAX_IMAGE_BYTES) return { status: 413, error: "The photo must be 4 MB or smaller" } as const;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const image = sniffImage(bytes);
  if (!image) return { status: 415, error: "Use a JPEG, PNG or WebP photo" } as const;
  const key = `products/${name}.${image.ext}`;
  await uploadImage(key, bytes, image.type);
  return { key };
}
