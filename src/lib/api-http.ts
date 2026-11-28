import { checkRateLimit, clientKey, type RateLimitResult } from "@/lib/rate-limit";

export function rateLimitHeaders(result: RateLimitResult, limit: number): HeadersInit {
  return {
    "X-RateLimit-Limit": String(limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
    ...(result.ok
      ? {}
      : { "Retry-After": String(result.retryAfterSec) }),
  };
}

export function enforceRateLimit(
  request: Request,
  route: keyof typeof import("@/lib/rate-limit").RATE_LIMITS,
  limits: { limit: number; windowMs: number },
): Response | null {
  const result = checkRateLimit(
    clientKey(request, route),
    limits.limit,
    limits.windowMs,
  );
  if (result.ok) return null;
  return Response.json(
    { error: "Too many requests. Slow down and try again." },
    {
      status: 429,
      headers: rateLimitHeaders(result, limits.limit),
    },
  );
}

/** Public-safe error copy — never echo upstream exception text. */
export function publicApiError(
  status: number,
  code:
    | "bad_request"
    | "not_found"
    | "upstream"
    | "rate_limited"
    | "invalid_username",
): { error: string; status: number } {
  switch (code) {
    case "bad_request":
      return { error: "Invalid request.", status };
    case "not_found":
      return { error: "Not found.", status };
    case "invalid_username":
      return { error: "Invalid GitHub username.", status };
    case "rate_limited":
      return { error: "Too many requests. Slow down and try again.", status };
    default:
      return { error: "Service temporarily unavailable.", status };
  }
}

export function pngErrorMessage(kind: "not_found" | "failed" = "failed"): string {
  return kind === "not_found" ? "Player not found" : "Scout unavailable";
}
