import { ImageResponse } from "next/og";

export const alt = "IceOVR GitHub scouting cards";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Solid fills only — Satori is unreliable with CSS gradients / shadows. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          overflow: "hidden",
          padding: "72px 84px",
          backgroundColor: "#020617",
          color: "white",
        }}
      >
        <div
          style={{
            position: "absolute",
            right: 0,
            top: 0,
            width: 420,
            height: 220,
            backgroundColor: "#0c4a6e",
            opacity: 0.45,
            display: "flex",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              fontSize: 24,
              fontWeight: 800,
              letterSpacing: 7,
              color: "#7dd3fc",
              display: "flex",
            }}
          >
            GITHUB SCOUTING DEPARTMENT
          </div>
          <div
            style={{
              marginTop: 22,
              display: "flex",
              fontSize: 94,
              fontWeight: 900,
              letterSpacing: -4,
              lineHeight: 0.88,
            }}
          >
            ICE<span style={{ color: "#e11d2e" }}>OVR</span>
          </div>
          <div
            style={{
              marginTop: 24,
              fontSize: 34,
              color: "#cbd5e1",
              display: "flex",
            }}
          >
            Your GitHub profile, scouted for the draft board.
          </div>
        </div>
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 300,
            height: 420,
            border: "5px solid #7dd3fc",
            backgroundColor: "#071b2d",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <div
              style={{
                fontSize: 112,
                fontWeight: 900,
                lineHeight: 1,
                display: "flex",
              }}
            >
              99
            </div>
            <div
              style={{
                marginTop: 12,
                fontSize: 22,
                fontWeight: 800,
                letterSpacing: 5,
                display: "flex",
              }}
            >
              GITHUB CARD
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
