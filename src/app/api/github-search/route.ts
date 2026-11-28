import { z } from "zod";
import { enforceRateLimit } from "@/lib/api-http";
import { RATE_LIMITS } from "@/lib/rate-limit";
import { githubAvatarUrl, isAllowedAvatarUrl } from "@/lib/avatar";

const GITHUB_API = "https://api.github.com";

const searchQuerySchema = z
  .string()
  .trim()
  .min(2)
  .max(39)
  .regex(/^[a-zA-Z0-9][a-zA-Z0-9-]{0,38}$/);

export async function GET(request: Request) {
  const limited = enforceRateLimit(request, "search", RATE_LIMITS.search);
  if (limited) return limited;

  const { searchParams } = new URL(request.url);
  const parsed = searchQuerySchema.safeParse(searchParams.get("q") ?? "");
  if (!parsed.success) return Response.json({ users: [] });

  const query = parsed.data;
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "User-Agent": "IceOVR-Team-Builder",
  };
  if (process.env.GITHUB_TOKEN)
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

  const response = await fetch(
    `${GITHUB_API}/search/users?q=${encodeURIComponent(query)}+in:login&per_page=5`,
    { headers, next: { revalidate: 60 } },
  );
  if (!response.ok) return Response.json({ users: [] });

  const payload = (await response.json()) as {
    items: Array<{ login: string; avatar_url: string; html_url: string }>;
  };
  return Response.json(
    {
      users: payload.items.map((user) => {
        const avatarUrl = isAllowedAvatarUrl(user.avatar_url)
          ? user.avatar_url
          : githubAvatarUrl(user.login);
        return {
          login: user.login,
          avatarUrl,
          url: `https://github.com/${encodeURIComponent(user.login)}`,
        };
      }),
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    },
  );
}
