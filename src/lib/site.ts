/**
 * Resolve the public site origin for OG tags, embeds, and sitemap.
 * Empty / invalid NEXT_PUBLIC_SITE_URL is treated as unset.
 * In production, never prefer bare localhost when Vercel URL exists.
 */
export function resolveSiteUrl(fallback = "http://localhost:3000"): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelHost = process.env.VERCEL_URL?.trim().replace(/^https?:\/\//, "");
  const vercel = vercelHost ? `https://${vercelHost}` : undefined;
  const isProd =
    process.env.NODE_ENV === "production" ||
    process.env.VERCEL_ENV === "production";

  const candidates = isProd
    ? [configured, vercel, fallback]
    : [configured, fallback, vercel];

  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      if (url.protocol !== "http:" && url.protocol !== "https:") continue;
      if (
        isProd &&
        (url.hostname === "localhost" || url.hostname === "127.0.0.1")
      ) {
        continue;
      }
      if (isProd && url.protocol !== "https:" && url.hostname !== "localhost") {
        continue;
      }
      return url.origin;
    } catch {
      /* try next */
    }
  }

  if (vercel) {
    try {
      return new URL(vercel).origin;
    } catch {
      /* fall through */
    }
  }

  return fallback;
}

export function isLocalSiteUrl(site: string): boolean {
  try {
    const host = new URL(site).hostname;
    return host === "localhost" || host === "127.0.0.1";
  } catch {
    return true;
  }
}
