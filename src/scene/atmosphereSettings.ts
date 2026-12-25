import { Vector3 } from "@babylonjs/core";

const SUN_DIRECTION = new Vector3(-0.36, 0.86, 0.36).normalize();

export const ATMOSPHERE_SETTINGS = Object.freeze({
  skyDomeDiameter: 1800,
  cloudCoverage: 0.52,
  cloudSpeed: 0.0065,
  environmentIntensity: 0.48,
  fogDensity: 0.00048,
  shadowMapSize: 1024
});

export function getSunDirection(): Vector3 {
  return SUN_DIRECTION.clone();
}
