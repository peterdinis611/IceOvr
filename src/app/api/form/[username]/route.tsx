import { ImageResponse } from "next/og";
import { scoutPlayer } from "@/lib/scout";
import { getSeasonForm } from "@/lib/season";
import { PNG_CACHE_CONTROL } from "@/lib/cache";
import { TIER_META } from "@/lib/tiers";
import { parseGitHubLogin, safeDownloadToken } from "@/lib/github-login";
import { enforceRateLimit, pngErrorMessage } from "@/lib/api-http";
import { RATE_LIMITS } from "@/lib/rate-limit";

/** Must be a literal for Next.js segment config. Keep in sync with SCOUT_REVALIDATE_SECONDS. */
export const revalidate = 3600;

export async function GET(
  request: Request,
  context: { params: Promise<{ username: string }> },
) {
  const limited = enforceRateLimit(request, "form", RATE_LIMITS.form);
  if (limited) return limited;

  const { username: raw } = await context.params;
  const username = parseGitHubLogin(raw);
  if (!username) {
    return Response.json(
      { error: "Invalid GitHub username." },
      { status: 400 },
    );
  }

  try {
    const card = await scoutPlayer(username);
    const form = getSeasonForm(card.contributionWeeks);
    const tier = TIER_META[card.tier];
    const arrow =
      form.direction === "rising" ? "▲" : form.direction === "falling" ? "▼" : "◆";
    const tone =
      form.direction === "rising"
        ? "#86efac"
        : form.direction === "falling"
          ? "#fda4af"
          : "#7dd3fc";
    const deltaLabel = form.delta > 0 ? `+${form.delta}` : String(form.delta);
    const estimated = card.dataQuality === "estimated";

    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            backgroundColor: "#0c1929",
            color: "#f8fafc",
            padding: 28,
            position: "relative",
          }}
        >
          <div
            style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              border: "2px solid rgba(255,255,255,0.14)",
              backgroundColor: "#111827",
              padding: 22,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 900,
                    letterSpacing: 3,
                    color: "#7dd3fc",
                    display: "flex",
                  }}
                >
                  LIVE SEASON FORM
                </div>
                <div
                  style={{
                    marginTop: 8,
                    fontSize: 28,
                    fontWeight: 900,
                    display: "flex",
                  }}
                >
                  {card.displayName}
                </div>
                <div
                  style={{
                    marginTop: 4,
                    fontSize: 14,
                    color: "rgba(248,250,252,0.65)",
                    display: "flex",
                  }}
                >
                  @{card.username}
                  {estimated ? " · estimated feed" : ""}
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-end",
                  gap: 8,
                }}
              >
                <div
                  style={{
                    backgroundColor: tier.accent,
                    color: "#0a0908",
                    padding: "4px 10px",
                    fontSize: 12,
                    fontWeight: 900,
                    letterSpacing: 2,
                    display: "flex",
                  }}
                >
                  {tier.label}
                </div>
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 900,
                    color: tone,
                    display: "flex",
                  }}
                >
                  {arrow} {deltaLabel}
                </div>
              </div>
            </div>

            <div
              style={{
                marginTop: 18,
                display: "flex",
                gap: 10,
                flex: 1,
              }}
            >
              <StatBox label="CURRENT" value={String(form.current)} accent="#7dd3fc" />
              <StatBox label="PRIOR" value={String(form.previous)} accent="#94a3b8" />
              <StatBox label="OVR" value={String(card.ovr)} accent="#ffb703" />
            </div>

            <div
              style={{
                marginTop: 14,
                display: "flex",
                justifyContent: "space-between",
                fontSize: 11,
                fontWeight: 900,
                letterSpacing: 2,
                color: "rgba(248,250,252,0.55)",
              }}
            >
              <span style={{ color: "#ffb703" }}>ICEOVR</span>
              <span>
                {form.current} contrib · last 30d
              </span>
            </div>
          </div>
        </div>
      ),
      {
        width: 640,
        height: 320,
        headers: {
          "Cache-Control": PNG_CACHE_CONTROL,
          "Content-Disposition": `inline; filename="iceovr-${safeDownloadToken(username)}-form.png"`,
        },
      },
    );
  } catch (error) {
    const notFound =
      error instanceof Error && /not found in the league/i.test(error.message);
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#1a1208",
            color: "#e11d2e",
            fontSize: 24,
            padding: 40,
            textAlign: "center",
          }}
        >
          {pngErrorMessage(notFound ? "not_found" : "failed")}
        </div>
      ),
      { width: 640, height: 320 },
    );
  }
}

function StatBox({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        border: "1px solid rgba(255,255,255,0.12)",
        backgroundColor: "#0a0908",
        padding: 10,
      }}
    >
      <div style={{ fontSize: 22, fontWeight: 900, color: accent, display: "flex" }}>
        {value}
      </div>
      <div
        style={{
          marginTop: 4,
          fontSize: 10,
          fontWeight: 900,
          letterSpacing: 2,
          color: "rgba(248,250,252,0.6)",
          display: "flex",
        }}
      >
        {label}
      </div>
    </div>
  );
}
