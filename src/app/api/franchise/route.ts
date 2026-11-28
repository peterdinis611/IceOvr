import { fetchOrgMembers } from "@/lib/github/org";
import { buildFranchiseRoster } from "@/lib/franchise";
import { scoutPlayer } from "@/lib/scout";
import { parseGitHubLogin } from "@/lib/github-login";
import { enforceRateLimit, publicApiError } from "@/lib/api-http";
import { RATE_LIMITS } from "@/lib/rate-limit";

const MAX_SCOUT = 16;

export async function GET(request: Request) {
  const limited = enforceRateLimit(
    request,
    "franchise",
    RATE_LIMITS.franchise,
  );
  if (limited) return limited;

  const { searchParams } = new URL(request.url);
  const org = parseGitHubLogin(searchParams.get("org"));

  if (!org) {
    const err = publicApiError(400, "bad_request");
    return Response.json({ error: err.error }, { status: err.status });
  }

  try {
    const { name, members } = await fetchOrgMembers(org);
    if (members.length === 0) {
      const err = publicApiError(404, "not_found");
      return Response.json({ error: err.error }, { status: err.status });
    }

    const toScout = members.slice(0, MAX_SCOUT);
    const settled = await Promise.allSettled(
      toScout.map((member) => scoutPlayer(member.login)),
    );
    const cards = settled.flatMap((result) =>
      result.status === "fulfilled" ? [result.value] : [],
    );

    if (cards.length === 0) {
      const err = publicApiError(502, "upstream");
      return Response.json({ error: err.error }, { status: err.status });
    }

    const assignment = buildFranchiseRoster(name, toScout, cards, MAX_SCOUT);
    const estimated = cards.some((card) => card.dataQuality === "estimated");

    return Response.json(
      {
        org,
        name,
        memberCount: members.length,
        scouted: cards.length,
        assignment,
        dataQuality: estimated ? "estimated" : "live",
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      },
    );
  } catch (error) {
    const notFound =
      error instanceof Error && /not found/i.test(error.message);
    const err = publicApiError(notFound ? 404 : 502, notFound ? "not_found" : "upstream");
    return Response.json({ error: err.error }, { status: err.status });
  }
}
