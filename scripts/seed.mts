// Uploads the product artwork to the Neon bucket and inserts the catalogue. Safe to run again:
// existing rows are left alone and only the seeded pictures are refreshed.
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { products } from "../src/db/schema";
import type { Category } from "../src/types/catalog";
import { productArt } from "./art.mts";

const catalogue: [string, Category, number, number, string, string][] = [
  ["Meadow Three-Seater Sofa", "Sofas", 32999, 6, "#6f8f72", "Deep cushioned three-seater in washable sage fabric on a solid wood frame."],
  ["Harbour Loveseat", "Sofas", 21499, 8, "#4f6d8f", "Compact two-seater in ocean blue, sized for apartment living rooms."],
  ["Cane Lounge Chair", "Chairs", 7999, 14, "#c08a4e", "Relaxed lounge chair with a woven-look back and solid wood legs."],
  ["Studio Desk Chair", "Chairs", 5499, 20, "#b5563f", "Padded terracotta chair for long hours at the desk."],
  ["Sheesham Dining Table", "Tables", 18999, 5, "#9a6236", "Six-seater dining table in sheesham finish with a sturdy apron."],
  ["Nook Study Table", "Tables", 6999, 12, "#b98553", "A slim study table that fits a small corner."],
  ["Banyan Queen Bed", "Beds", 27999, 4, "#8d6a9f", "Queen size bed with a tall headboard and slatted base."],
  ["Lotus Single Bed", "Beds", 13999, 9, "#d08c9a", "Single bed for children's and guest rooms."],
  ["Teak Wardrobe", "Storage", 24999, 3, "#a87444", "Two-door wardrobe with hanging rail and three shelves."],
  ["Pebble Cabinet", "Storage", 8999, 11, "#7d8a99", "Low cabinet for shoes, linen or toys."],
  ["Lantern Floor Lamp", "Lighting", 3499, 18, "#e0a94f", "Warm floor lamp with a fabric shade."],
  ["Dune Reading Lamp", "Lighting", 2799, 25, "#d9774f", "Focused reading light with a weighted base."],
];

const s3 = new S3Client({ forcePathStyle: true });
const pool = new Pool({ connectionString: process.env.DATABASE_URL_UNPOOLED });
const db = drizzle(pool);

for (const [name, category, price, stock, colour, description] of catalogue) {
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const imageKey = `seed/${slug}.svg`;
  await s3.send(new PutObjectCommand({ Bucket: "product-images", Key: imageKey, Body: productArt(slug, colour), ContentType: "image/svg+xml" }));
  await db.insert(products).values({ slug, name, category, price, stock, description, imageKey }).onConflictDoNothing();
}
const rows = await db.select().from(products);
console.log(`Seed complete: ${rows.length} products in the database.`);
await pool.end();
