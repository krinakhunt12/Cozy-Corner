import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { auth } from "./server";

export async function getUser() {
  const { data } = await auth.getSession();
  return data?.user ?? null;
}

/** Admin is a role in neon_auth, read fresh from the database (grant it with `npm run make-admin`). */
export async function isAdmin(userId: string) {
  const result = await db.execute(sql`select role from neon_auth."user" where id = ${userId}`);
  return result.rows[0]?.role === "admin";
}
