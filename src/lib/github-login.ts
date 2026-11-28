import { z } from "zod";

/** GitHub login: 1–39 chars, alphanumeric or hyphen, no leading/trailing hyphen. */
export const githubLoginSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/^@/, ""))
  .pipe(
    z
      .string()
      .min(1)
      .max(39)
      .regex(
        /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/,
        "Invalid GitHub username",
      ),
  );

export const githubOrgSchema = githubLoginSchema;

const RESERVED_PNG_NAMES = new Set([
  "icon",
  "apple-icon",
  "favicon",
  "opengraph-image",
  "twitter-image",
  "robots",
  "sitemap",
  "manifest",
  "card",
  "form",
  "api",
  "sw",
]);

export function parseGitHubLogin(raw: string | null | undefined): string | null {
  if (raw == null) return null;
  const cleaned = decodeURIComponent(raw)
    .replace(/-form\.png$/i, "")
    .replace(/\.png$/i, "")
    .trim();
  const parsed = githubLoginSchema.safeParse(cleaned);
  if (!parsed.success) return null;
  if (RESERVED_PNG_NAMES.has(parsed.data.toLowerCase())) return null;
  return parsed.data;
}

export function parseGitHubLoginList(
  raw: string | null | undefined,
  max = 16,
): string[] {
  if (!raw) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(",")) {
    const login = parseGitHubLogin(part);
    if (!login) continue;
    const key = login.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(login);
    if (out.length >= max) break;
  }
  return out;
}

/** Safe token for Content-Disposition filenames. */
export function safeDownloadToken(value: string, max = 48): string {
  return value.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, max) || "card";
}
