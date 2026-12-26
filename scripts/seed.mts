// Uploads the product artwork to the Neon bucket and inserts the catalogue. Safe to run again.
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { products } from "../src/db/schema";
import type { Category } from "../src/types/catalog";

const wood = "#8a5a33", dark = "#5b3a22";
const rect = (x: number, y: number, w: number, h: number, fill: string, r = 6) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;

// Original flat illustrations, one per kind of furniture.
const art: Record<Category, (c: string) => string> = {
  Sofas: (c) => rect(80, 130, 240, 80, c, 24) + rect(55, 170, 45, 80, c, 18) + rect(300, 170, 45, 80, c, 18) + rect(95, 195, 210, 50, c, 12) + rect(95, 195, 210, 6, "#0002") + rect(75, 250, 10, 22, dark) + rect(315, 250, 10, 22, dark),
  Chairs: (c) => rect(150, 60, 100, 120, c, 20) + rect(140, 170, 120, 30, c, 10) + rect(148, 200, 12, 75, wood) + rect(240, 200, 12, 75, wood),
  Tables: (c) => rect(60, 130, 280, 24, c) + rect(85, 154, 14, 115, dark) + rect(301, 154, 14, 115, dark) + rect(99, 164, 202, 14, wood),
  Beds: (c) => rect(60, 90, 28, 180, wood) + rect(88, 170, 250, 60, "#f4efe6", 12) + rect(150, 170, 188, 60, c, 12) + rect(98, 148, 60, 30, "#fff", 12) + rect(88, 225, 260, 22, dark) + rect(326, 245, 14, 25, dark),
  Storage: (c) => rect(110, 55, 180, 210, c, 8) + rect(122, 67, 75, 186, "#0001") + rect(203, 67, 75, 186, "#0001") + rect(186, 145, 6, 30, dark) + rect(208, 145, 6, 30, dark) + rect(120, 265, 14, 14, dark) + rect(266, 265, 14, 14, dark),
  Lighting: (c) => `<path d="M165 60h70l35 80H130z" fill="${c}"/><ellipse cx="200" cy="150" rx="80" ry="18" fill="#ffd98a" opacity=".5"/>` + rect(196, 140, 8, 125, dark) + rect(150, 262, 100, 14, wood),
};

const svg = (category: Category, colour: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#f3ece2"/><ellipse cx="200" cy="274" rx="150" ry="10" fill="#0001"/>${art[category](colour)}</svg>`;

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
  await s3.send(new PutObjectCommand({ Bucket: "product-images", Key: imageKey, Body: svg(category, colour), ContentType: "image/svg+xml" }));
  await db.insert(products).values({ slug, name, category, price, stock, description, imageKey }).onConflictDoNothing();
}
const rows = await db.select().from(products);
console.log(`Seed complete: ${rows.length} products in the database.`);
await pool.end();
