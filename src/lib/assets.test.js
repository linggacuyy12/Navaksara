import { describe, expect, it } from "vitest";
import { resolveAssetUrl } from "./assets";

describe("resolveAssetUrl", () => {
  it("keeps root-relative paths when base is /", () => {
    expect(resolveAssetUrl("/images/logo-mark.webp", "/")).toBe(
      "/images/logo-mark.webp",
    );
  });

  it("prefixes non-root base paths cleanly", () => {
    expect(resolveAssetUrl("/images/logo-mark.webp", "/navaksara/")).toBe(
      "/navaksara/images/logo-mark.webp",
    );
  });

  it("leaves absolute URLs untouched", () => {
    expect(
      resolveAssetUrl("https://example.com/a.webp", "/navaksara/"),
    ).toBe("https://example.com/a.webp");
  });
});
