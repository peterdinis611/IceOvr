import { TtlMap } from "@/lib/cache/ttl-map";

type Bucket = { count: number; resetAt: number };

/** Per-process fixed window limiter (best-effort on multi-instance deploys). */
const buckets = new TtlMap<Bucket>(60_000, 5_000);

export type RateLimitResult =
  | { ok: true; remaining: number; resetAt: number }
  | { ok: false; remaining: 0; resetAt: number; retryAfterSec: number };

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): RateLimitResult {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + windowMs;
    buckets.set(key, { count: 1, resetAt }, windowMs);
    return { ok: true, remaining: Math.max(0, limit - 1), resetAt };
  }
  if (existing.count >= limit) {
    return {
      ok: false,
      remaining: 0,
      resetAt: existing.resetAt,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  buckets.set(key, existing, Math.max(1, existing.resetAt - now));
  return {
    ok: true,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
}

export function clientKey(request: Request, route: string): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown";
  return `${route}:${ip}`;
}

/** Stricter for heavy scout/PNG routes; looser for search autocomplete. */
export const RATE_LIMITS = {
  card: { limit: 30, windowMs: 60_000 },
  form: { limit: 30, windowMs: 60_000 },
  teamCard: { limit: 20, windowMs: 60_000 },
  teamRating: { limit: 12, windowMs: 60_000 },
  franchise: { limit: 8, windowMs: 60_000 },
  search: { limit: 60, windowMs: 60_000 },
} as const;
