import { describe, expect, it } from "vitest";
import {
  fetchAvatarDataUrl,
  githubAvatarUrl,
  isAllowedAvatarUrl,
  withAvatarSize,
} from "@/lib/avatar";

describe("avatar helpers", () => {
  it("builds GitHub avatar CDN URLs with s=", () => {
    expect(githubAvatarUrl("gaearon", 64)).toBe(
      "https://avatars.githubusercontent.com/gaearon?s=64",
    );
  });

  it("normalizes size query on avatars.githubusercontent.com", () => {
    expect(
      withAvatarSize("https://avatars.githubusercontent.com/u/1?v=4", 320),
    ).toBe("https://avatars.githubusercontent.com/u/1?v=4&s=320");
  });

  it("leaves non-GitHub hosts unchanged", () => {
    expect(withAvatarSize("https://example.com/a.png", 64)).toBe(
      "https://example.com/a.png",
    );
  });

  it("allowlists only avatars.githubusercontent.com over https", () => {
    expect(
      isAllowedAvatarUrl("https://avatars.githubusercontent.com/u/1"),
    ).toBe(true);
    expect(isAllowedAvatarUrl("https://github.com/gaearon.png")).toBe(false);
    expect(isAllowedAvatarUrl("http://avatars.githubusercontent.com/u/1")).toBe(
      false,
    );
    expect(isAllowedAvatarUrl("https://evil.example/ssrf")).toBe(false);
  });

  it("refuses to fetch non-allowlisted avatar URLs", async () => {
    await expect(
      fetchAvatarDataUrl("https://evil.example/ssrf.png"),
    ).resolves.toBeNull();
  });
});

