export const CHAIN_WEIGHTS = [0.12, 0.24, 0.38, 0.56];
export const MAX_CHAIN_WEIGHT = CHAIN_WEIGHTS[CHAIN_WEIGHTS.length - 1];
export const PIS_BOLONG_REST_Y = 56;
export const HOVER_RELEASE_DISTANCE = 175;
export const HOVER_MAX_RADIUS = 92;
export const DRAG_MAX_RADIUS = 122;

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function quantize(value) {
  return Math.round(value * 2) / 2;
}

export function softClamp(value, limit) {
  if (limit <= 0) return 0;
  return limit * Math.tanh(value / (limit * 1.15));
}

export function softBoundOffset(dx, dy, maxRadius) {
  const dist = Math.hypot(dx, dy);
  if (dist === 0) return { x: 0, y: 0 };

  const boundedDist = maxRadius * Math.tanh(dist / (maxRadius * 1.1));
  const scale = boundedDist / dist;
  return {
    x: dx * scale,
    y: dy * scale,
  };
}

export function createSpringState(initial = 0) {
  return { value: initial, velocity: 0 };
}

/**
 * Semi-implicit Euler spring step with sub-stepping so large dt spikes
 * (for example after switching browser tabs) remain numerically stable.
 */
export function stepSpring(state, target, config, dt) {
  const stiffness = config.stiffness ?? 140;
  const damping = config.damping ?? 13;
  const mass = Math.max(0.01, config.mass ?? 1);
  const restDelta = config.restDelta ?? 0.05;
  const restSpeed = config.restSpeed ?? 0.05;

  const clampedDt = clamp(Number.isFinite(dt) ? dt : 0, 0, 0.1);
  if (clampedDt <= 0) {
    return (
      Math.abs(target - state.value) <= restDelta &&
      Math.abs(state.velocity) <= restSpeed
    );
  }

  const maxStep = 1 / 120;
  const steps = Math.max(1, Math.ceil(clampedDt / maxStep));
  const h = clampedDt / steps;

  for (let i = 0; i < steps; i++) {
    const force = (target - state.value) * stiffness;
    const accel = (force - damping * state.velocity) / mass;
    state.velocity += accel * h;
    state.value += state.velocity * h;
  }

  const settled =
    Math.abs(target - state.value) <= restDelta &&
    Math.abs(state.velocity) <= restSpeed;

  if (settled) {
    state.value = target;
    state.velocity = 0;
  }

  return settled;
}

export function computeSwingRotate({
  coinX,
  coinY,
  anchorX = 0,
  anchorY = 0,
  targetX = coinX,
  ambientTilt = 0,
  restY = PIS_BOLONG_REST_Y,
}) {
  const relX = coinX - anchorX;
  const dy = Math.max(24, coinY + restY - anchorY);
  const baseDeg = -((Math.atan2(relX, dy) * 180) / Math.PI);
  const whip = clamp((targetX - coinX) * 0.18, -14, 14);
  return clamp(baseDeg * 0.85 + whip + ambientTilt, -38, 38);
}

export function buildHiddenCordPath({ leafX, assemblyHeight, leafY3 = 0 }) {
  const x0 = leafX[0] ?? 0;
  const x1 = leafX[1] ?? 0;
  const x2 = leafX[2] ?? 0;
  const x3 = leafX[3] ?? 0;
  const h = assemblyHeight || 680;

  const topPadding = 32;
  const bottomPadding = 80;
  const gap = 20;
  const stackH = Math.max(260, h - topPadding - bottomPadding);
  const bladeH = (stackH - gap * 3) / 4;

  const y0 = topPadding + bladeH * 0.5;
  const y1 = y0 + bladeH + gap;
  const y2 = y1 + bladeH + gap;
  const y3 = y2 + bladeH + gap + leafY3;
  const bottomExitY = h - bottomPadding + leafY3;

  return [
    "M 0 14",
    `L ${quantize(x0)} ${quantize(y0)}`,
    `L ${quantize(x1)} ${quantize(y1)}`,
    `L ${quantize(x2)} ${quantize(y2)}`,
    `L ${quantize(x3)} ${quantize(y3)}`,
    `L ${quantize(x3)} ${quantize(bottomExitY)}`,
  ].join(" ");
}

export function buildLowerCordPath({
  coinX,
  coinY,
  anchorX = 0,
  anchorY = 0,
  targetX = coinX,
  targetY = coinY,
  swingRotate = 0,
  restY = PIS_BOLONG_REST_Y,
}) {
  const cy = coinY + restY;
  const sy = anchorY - 2;
  const ty = targetY + restY;

  const rad = (swingRotate * Math.PI) / 180;
  const knotX = coinX + Math.sin(rad) * 6;
  const knotY = cy - Math.cos(rad) * 6;

  const dx = knotX - anchorX;
  const dy = knotY - sy;
  const dist = Math.hypot(dx, dy);

  const sag = Math.min(26, Math.max(0, restY - dist) * 0.55);
  const flexX = clamp((coinX - targetX) * 0.25, -16, 16);
  const flexY = clamp((cy - ty) * 0.18, -10, 10);

  const c1x = anchorX + dx * 0.22 + flexX * 0.65;
  const c1y = sy + Math.max(12, dy * 0.45) + sag * 0.75 + flexY * 0.5;
  const c2x = anchorX + dx * 0.78 + flexX * 0.9;
  const c2y = sy + dy * 0.72 + sag * 0.65 + flexY * 0.6;

  return `M ${quantize(anchorX)} ${quantize(sy)} C ${quantize(c1x)} ${quantize(c1y)}, ${quantize(c2x)} ${quantize(c2y)}, ${quantize(knotX)} ${quantize(knotY)}`;
}
