import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 7,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "flagcdn.com",
      },
      {
        protocol: "https",
        hostname: "cdn.jsdelivr.net",
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/form/:username.png",
        destination: "/api/form/:username",
      },
      {
        source: "/card/:username.png",
        destination: "/api/card/:username",
      },
      // Narrow legacy form embeds only (not catch-all /:user.png)
      {
        source: "/:username-form.png",
        destination: "/api/form/:username",
      },
    ];
  },
};

export default nextConfig;
