import { describe, expect, it } from "vitest";
import {
  buildHiddenCordPath,
  buildLowerCordPath,
  computeSwingRotate,
  createSpringState,
  softBoundOffset,
  softClamp,
  stepSpring,
} from "./lontarPhysics";

describe("lontarPhysics", () => {
  it("soft-clamps displacements smoothly inside limits", () => {
    expect(softClamp(0, 68)).toBe(0);
    expect(softClamp(1000, 68)).toBeLessThan(68);
    expect(softClamp(-1000, 68)).toBeGreaterThan(-68);
  });

  it("soft-bounds radial pendulum offset within maxRadius", () => {
    expect(softBoundOffset(0, 0, 100)).toEqual({ x: 0, y: 0 });
    const bounded = softBoundOffset(300, 400, 100);
    expect(Math.hypot(bounded.x, bounded.y)).toBeLessThan(100);
  });

  it("converges spring state stably even with large dt spikes", () => {
    const spring = createSpringState(0);
    for (let i = 0; i < 120; i++) {
      stepSpring(
        spring,
        50,
        { stiffness: 140, damping: 16, mass: 1, restDelta: 0.1, restSpeed: 0.1 },
        0.5,
      );
    }
    expect(Number.isFinite(spring.value)).toBe(true);
    expect(spring.value).toBeCloseTo(50, 0);
  });

  it("builds valid upper and lower SVG cord paths and bounded swing rotation", () => {
    const upper = buildHiddenCordPath({
      leafX: [0, 4, 8, 12],
      assemblyHeight: 680,
      leafY3: 2,
    });
    expect(upper).toMatch(/^M 0 14 L /);

    const rot = computeSwingRotate({
      coinX: 80,
      coinY: 10,
      anchorX: 12,
      anchorY: 2,
      targetX: 100,
    });
    expect(Math.abs(rot)).toBeLessThanOrEqual(38);

    const lower = buildLowerCordPath({
      coinX: 80,
      coinY: 10,
      anchorX: 12,
      anchorY: 2,
      targetX: 100,
      targetY: 10,
      swingRotate: rot,
    });
    expect(lower).toMatch(/^M 12 0 C /);
  });
});
