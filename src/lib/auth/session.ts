import "server-only";
import { sql } from "drizzle-orm";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/db";
import { crossOrigin, fail } from "@/lib/http";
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

/** For admin pages. Every page calls this itself: layouts do not re-run on client navigation. */
export async function requireAdminPage() {
  await connection();
  const user = await getUser();
  if (!user) redirect("/account?next=/admin");
  if (!(await isAdmin(user.id))) notFound();
  return user;
}

/** For admin API routes: returns the refusal to send, or null when the caller may go on. */
export async function refuseNonAdmin(request: Request) {
  if (crossOrigin(request)) return fail(403, "Cross-origin request refused");
  const user = await getUser();
  if (!user) return fail(401, "Please sign in");
  if (!(await isAdmin(user.id))) return fail(403, "Only the shop admin can do this");
  return null;
}
