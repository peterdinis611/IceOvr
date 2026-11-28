import { ImageResponse } from "next/og";
import { fetchAvatarDataUrl, githubAvatarUrl } from "@/lib/avatar";
import { parseGitHubLogin, safeDownloadToken } from "@/lib/github-login";
import { enforceRateLimit } from "@/lib/api-http";
import { RATE_LIMITS } from "@/lib/rate-limit";

/** Node runtime — share process scout/avatar cache with other PNG routes. */
export const runtime = "nodejs";

const POSITIONS = [
  { key: "lw", label: "LW", left: 170, top: 185 },
  { key: "c", label: "C", left: 470, top: 135 },
  { key: "rw", label: "RW", left: 770, top: 185 },
  { key: "ld", label: "LD", left: 310, top: 365 },
  { key: "rd", label: "RD", left: 635, top: 365 },
  { key: "g", label: "G", left: 935, top: 325 },
] as const;

export async function GET(request: Request) {
  const limited = enforceRateLimit(request, "teamCard", RATE_LIMITS.teamCard);
  if (limited) return limited;

  const { searchParams } = new URL(request.url);
  const name = sanitizeName(searchParams.get("name")) || "My IceOVR Team";
  const roster = POSITIONS.map((position) => ({
    ...position,
    username: parseGitHubLogin(searchParams.get(position.key)),
  }));
  const players = await Promise.all(
    roster.map(async (player) => ({
      ...player,
      avatarSrc: player.username
        ? await fetchAvatarDataUrl(githubAvatarUrl(player.username, 160), 160)
        : null,
    })),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#030d18",
          color: "white",
          position: "relative",
          overflow: "hidden",
          padding: 54,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 54,
            right: 54,
            top: 130,
            bottom: 46,
            border: "2px solid rgba(125,211,252,.32)",
            backgroundColor: "#0b2b44",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 598,
            top: 130,
            bottom: 46,
            width: 4,
            backgroundColor: "rgba(225,29,46,.72)",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 525,
            top: 260,
            width: 150,
            height: 150,
            border: "2px solid rgba(125,211,252,.32)",
            borderRadius: 999,
            display: "flex",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", zIndex: 1 }}>
          <span
            style={{
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: 5,
              color: "#7dd3fc",
            }}
          >
            ICEOVR · FRANCHISE MODE
          </span>
          <span
            style={{
              marginTop: 8,
              fontSize: 48,
              fontWeight: 900,
              letterSpacing: 1,
            }}
          >
            {name.toUpperCase()}
          </span>
          <span
            style={{
              marginTop: 8,
              fontSize: 16,
              letterSpacing: 3,
              color: "rgba(255,255,255,.55)",
            }}
          >
            GITHUB STARTING SIX
          </span>
        </div>
        <div
          style={{
            position: "absolute",
            right: 58,
            top: 55,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
          }}
        >
          <span
            style={{
              fontSize: 18,
              fontWeight: 800,
              letterSpacing: 3,
              color: "#fda4af",
            }}
          >
            NHL-STYLE
          </span>
          <span
            style={{
              marginTop: 5,
              fontSize: 11,
              letterSpacing: 2,
              color: "rgba(255,255,255,.45)",
            }}
          >
            UNOFFICIAL CONCEPT
          </span>
        </div>
        {players.map((player) => (
          <div
            key={player.key}
            style={{
              position: "absolute",
              left: player.left,
              top: player.top,
              width: 150,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              zIndex: 2,
            }}
          >
            <div
              style={{
                width: 96,
                height: 96,
                display: "flex",
                overflow: "hidden",
                borderRadius: 999,
                border: "3px solid rgba(255,255,255,.7)",
                backgroundColor: "#020b14",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {player.avatarSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={player.avatarSrc} width={96} height={96} alt="" />
              ) : null}
            </div>
            <span
              style={{
                marginTop: 10,
                fontSize: 15,
                fontWeight: 900,
                letterSpacing: 1,
                color: player.username ? "white" : "rgba(255,255,255,.42)",
              }}
            >
              {player.username ? `@${player.username}` : "OPEN SLOT"}
            </span>
            <span
              style={{
                marginTop: 3,
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: 3,
                color: "#7dd3fc",
              }}
            >
              {player.label}
            </span>
          </div>
        ))}
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": `attachment; filename="${safeDownloadToken(fileName(name))}-lineup.png"`,
      },
    },
  );
}

function sanitizeName(value: string | null): string {
  return (value ?? "").replace(/[^\p{L}\p{N} .'-]/gu, "").trim().slice(0, 42);
}

function fileName(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "iceovr-team"
  );
}
