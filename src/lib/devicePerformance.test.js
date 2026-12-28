import { describe, expect, it } from "vitest";
import { isLegacyMobileUserAgent, isLowPowerDevice } from "./devicePerformance";

describe("devicePerformance", () => {
  it("flags legacy Android and iOS user agents", () => {
    expect(
      isLegacyMobileUserAgent(
        "Mozilla/5.0 (Linux; Android 10; SM-A105F) AppleWebKit/537.36",
      ),
    ).toBe(true);
    expect(
      isLegacyMobileUserAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 14_7 like Mac OS X)",
      ),
    ).toBe(true);
    expect(
      isLegacyMobileUserAgent(
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36",
      ),
    ).toBe(false);
    expect(
      isLegacyMobileUserAgent(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X)",
      ),
    ).toBe(false);
  });

  it("steps down on legacy mobile OS, 3g coarse pointer, or reduced motion", () => {
    expect(
      isLowPowerDevice({
        coarsePointer: true,
        saveData: false,
        reducedMotion: false,
        legacyMobileOs: true,
      }),
    ).toBe(true);
    expect(
      isLowPowerDevice({
        coarsePointer: true,
        saveData: false,
        effectiveType: "3g",
        reducedMotion: false,
      }),
    ).toBe(true);
    expect(
      isLowPowerDevice({
        coarsePointer: false,
        saveData: false,
        effectiveType: "3g",
        reducedMotion: false,
        legacyMobileOs: true,
      }),
    ).toBe(false);
  });
});
