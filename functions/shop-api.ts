import { parseEnv } from "@neon/env";
import { attachDatabasePool } from "@neon/functions";
import { Hono } from "hono";
import { Pool } from "pg";
import { z } from "zod";
import config from "../neon";

// Public, read-only endpoints. Nothing here returns customer data.
const env = parseEnv(config, ["DATABASE_URL"]);
// "require" already means full certificate checks in this pg version; saying so stops its warning.
const connectionString = env.postgres.databaseUrl.replace("sslmode=require", "sslmode=verify-full");
const pool = new Pool({ connectionString, max: 5 });
attachDatabasePool(pool);

const quoteQuery = z.object({
  subtotal: z.coerce.number().int().min(0),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/),
});

const app = new Hono()
  .get("/health", async (c) => {
    const { rows } = await pool.query<{ products: number }>("select count(*)::int as products from products");
    return c.json({ ok: true, products: rows[0].products });
  })
  .get("/quote", (c) => {
    const parsed = quoteQuery.safeParse(c.req.query());
    if (!parsed.success) return c.json({ error: "subtotal and a 6-digit pincode are required" }, 400);
    const { subtotal, pincode } = parsed.data;
    // Free above ₹25,000; otherwise the fee and time grow with the postal zone (first digit).
    const zone = Number(pincode[0]);
    const fee = subtotal >= 25_000 ? 0 : 499 + zone * 50;
    return c.json({ pincode, subtotal, fee, etaDays: 3 + Math.ceil(zone / 2) });
  });

export default app;
