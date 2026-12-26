import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

// node-postgres on the pooled URL: the app runs on a Node.js server (or Vercel Fluid compute).
// "require" already means full certificate checks in this pg version; saying so stops its warning.
const connectionString = process.env.DATABASE_URL?.replace("sslmode=require", "sslmode=verify-full");
const pool = new Pool({ connectionString, max: 5 });
attachDatabasePool(pool);

export const db = drizzle(pool, { schema });
