import "server-only";

// Kept in memory, so each server instance counts on its own. Enough to stop one visitor hammering a form.
const hits = new Map<string, number[]>();

export function tooMany(key: string, limit: number, windowMs = 10 * 60_000) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((at) => now - at < windowMs);
  if (recent.length >= limit) return true;
  if (hits.size > 5000) hits.clear();
  hits.set(key, [...recent, now]);
  return false;
}
