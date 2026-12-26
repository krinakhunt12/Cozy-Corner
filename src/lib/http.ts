import "server-only";

export const fail = (status: number, error: string) => Response.json({ error }, { status });

/** Cookie-authenticated writes must come from our own pages. */
export function crossOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false; // non-browser clients send no Origin and no ambient cookies
  return new URL(origin).host !== request.headers.get("host");
}
