import { askAssistant } from "@/lib/assistant";
import { getUser } from "@/lib/auth/session";
import { crossOrigin, fail } from "@/lib/http";
import { tooMany } from "@/lib/rate-limit";
import { assistantSchema } from "@/types";

export async function POST(request: Request) {
  if (crossOrigin(request)) return fail(403, "Cross-origin request refused");
  const user = await getUser();
  if (!user) return fail(401, "Please sign in to use the assistant"); // model calls cost money
  if (tooMany(`assistant:${user.id}`, 20)) return fail(429, "That is a lot of questions. Please wait a few minutes");
  const parsed = assistantSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(400, "Ask a question of 3 to 500 characters");
  try {
    return Response.json(await askAssistant(parsed.data.messages));
  } catch (error) {
    console.error("Assistant failed:", error instanceof Error ? error.message : error);
    return fail(503, "The assistant is unavailable right now. Please try again");
  }
}
