// Rate limit simple en mémoire (par utilisateur). Suffisant pour un MVP mono-instance.
// En production multi-instances : remplacer par @upstash/ratelimit (Redis).
const WINDOW_MS = 60_000;
const MAX_HITS = 6; // 6 générations / minute / utilisateur

const buckets = new Map<string, number[]>();

export function rateLimit(userId: string): { ok: boolean; retryAfter?: number } {
  const now = Date.now();
  const hits = (buckets.get(userId) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_HITS) {
    const retryAfter = Math.ceil((WINDOW_MS - (now - hits[0])) / 1000);
    return { ok: false, retryAfter };
  }
  hits.push(now);
  buckets.set(userId, hits);
  return { ok: true };
}
