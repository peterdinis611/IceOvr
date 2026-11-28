import { describe, expect, it } from "vitest";
import {
  parseGitHubLogin,
  parseGitHubLoginList,
  safeDownloadToken,
} from "@/lib/github-login";

describe("parseGitHubLogin", () => {
  it("accepts valid logins and strips @ / .png", () => {
    expect(parseGitHubLogin("@gaearon")).toBe("gaearon");
    expect(parseGitHubLogin("gaearon.png")).toBe("gaearon");
    expect(parseGitHubLogin("octo-cat-form.png")).toBe("octo-cat");
  });

  it("rejects reserved and invalid names", () => {
    expect(parseGitHubLogin("favicon")).toBeNull();
    expect(parseGitHubLogin("-bad")).toBeNull();
    expect(parseGitHubLogin("bad-")).toBeNull();
    expect(parseGitHubLogin("has space")).toBeNull();
    expect(parseGitHubLogin("")).toBeNull();
  });
});

describe("parseGitHubLoginList", () => {
  it("dedupes and caps", () => {
    expect(parseGitHubLoginList("alice,@Alice,bob,!!!", 2)).toEqual([
      "alice",
      "bob",
    ]);
  });
});

describe("safeDownloadToken", () => {
  it("strips header-hostile characters", () => {
    expect(safeDownloadToken('evil"; filename="x')).toBe("evil___filename__x");
  });

});
