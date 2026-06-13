import * as THREE from "three";

/** Shared multipliers for mouse-follow behavior across Baymax face components */
export const MOUSE_FOLLOW = {
  xMultiplier: 0.06,
  yMultiplier: 0.04,
  lerpFactor: 0.06,
} as const;

/**
 * Applies mouse-following position to a Three.js object.
 * Used by BaymaxEye and EyeConnector to keep the mouse-follow
 * behavior consistent and DRY.
 */
export function applyMouseFollow(
  object: THREE.Object3D,
  mouseTarget: { x: number; y: number },
  basePosition: { x: number; y: number } = { x: 0, y: 0 }
) {
  const targetX = basePosition.x + mouseTarget.x * MOUSE_FOLLOW.xMultiplier;
  const targetY = basePosition.y + mouseTarget.y * MOUSE_FOLLOW.yMultiplier;

  object.position.x = THREE.MathUtils.lerp(
    object.position.x,
    targetX,
    MOUSE_FOLLOW.lerpFactor
  );
  object.position.y = THREE.MathUtils.lerp(
    object.position.y,
    targetY,
    MOUSE_FOLLOW.lerpFactor
  );
}
