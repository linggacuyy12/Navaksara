import { describe, expect, it } from "vitest";
import {
  applyRubberBand,
  computeDragThumb,
  computeRelativeSegmentRect,
  findSegmentIndexAtX,
  interpolateSegmentWidth,
} from "./segmentedSlider";

const SEGMENTS = [
  { left: 4, width: 60 },
  { left: 68, width: 100 },
  { left: 172, width: 80 },
];

describe("segmentedSlider", () => {
  it("applies asymptotic rubber-band resistance", () => {
    expect(applyRubberBand(0, 3)).toBe(0);
    expect(applyRubberBand(20, 3)).toBeGreaterThan(0);
    expect(applyRubberBand(2000, 3)).toBeLessThanOrEqual(3);
  });

  it("interpolates width between neighboring segment centers", () => {
    expect(interpolateSegmentWidth(SEGMENTS, 34)).toBe(60);
    expect(interpolateSegmentWidth(SEGMENTS, 118)).toBe(100);
    expect(interpolateSegmentWidth(SEGMENTS, 76)).toBeCloseTo(80, 1);
  });

  it("finds gap-free segment indices at boundaries", () => {
    expect(findSegmentIndexAtX(SEGMENTS, 10)).toBe(0);
    expect(findSegmentIndexAtX(SEGMENTS, 65.9)).toBe(0);
    expect(findSegmentIndexAtX(SEGMENTS, 66.1)).toBe(1);
    expect(findSegmentIndexAtX(SEGMENTS, 250)).toBe(2);
  });

  it("clamps thumb drag with overshoot ratio at edges", () => {
    const leftEdge = computeDragThumb(SEGMENTS, -40, 3);
    expect(leftEdge.targetIndex).toBe(0);
    expect(leftEdge.overshootRatio).toBeLessThan(0);
    expect(leftEdge.left).toBeGreaterThanOrEqual(1);

    const rightEdge = computeDragThumb(SEGMENTS, 400, 3);
    expect(rightEdge.targetIndex).toBe(2);
    expect(rightEdge.overshootRatio).toBeGreaterThan(0);
  });

  it("computes padding-box relative rect accounting for track border", () => {
    const trackRect = { left: 100, top: 50 };
    const itemRect = { left: 105, top: 55, width: 120, height: 44 };
    expect(
      computeRelativeSegmentRect(itemRect, trackRect, {
        borderLeft: 1,
        borderTop: 1,
        scaleX: 1,
        scaleY: 1,
      }),
    ).toEqual({ left: 4, top: 4, width: 120, height: 44 });
  });

  it("scales border inset and deltas properly under CSS transforms", () => {
    const trackRect = { left: 100, top: 50 };
    const itemRect = { left: 102.5, top: 52.5, width: 60, height: 22 };
    expect(
      computeRelativeSegmentRect(itemRect, trackRect, {
        borderLeft: 1,
        borderTop: 1,
        scaleX: 0.5,
        scaleY: 0.5,
      }),
    ).toEqual({ left: 4, top: 4, width: 120, height: 44 });
  });
});
