import { db } from "@/db";
import { enquiries } from "@/db/schema";
import { crossOrigin, fail } from "@/lib/http";
import { tooMany } from "@/lib/rate-limit";
import { enquirySchema } from "@/types";

/** The public contact form. */
export async function POST(request: Request) {
  if (crossOrigin(request)) return fail(403, "Cross-origin request refused");
  const from = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (tooMany(`enquiry:${from}`, 5)) return fail(429, "Please wait a few minutes before sending another message");
  const parsed = enquirySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, parsed.error.issues[0].message);
  await db.insert(enquiries).values(parsed.data);
  return Response.json({ sent: true }, { status: 201 });
}
