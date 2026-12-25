import {
  Color3,
  DirectionalLight,
  Scene,
  ShadowGenerator
} from "@babylonjs/core";
import { ATMOSPHERE_SETTINGS, getSunDirection } from "./atmosphereSettings";

export interface SunSystem {
  light: DirectionalLight;
  shadows: ShadowGenerator;
}

export function createSunSystem(scene: Scene): SunSystem {
  const sunDirection = getSunDirection();
  const lightDirection = sunDirection.scale(-1);
  const light = new DirectionalLight("sun-light", lightDirection, scene);

  light.position.copyFrom(sunDirection.scale(600));
  light.intensity = 2.0;
  light.diffuse = new Color3(1.0, 0.89, 0.76);
  light.specular = new Color3(1.0, 0.94, 0.84);
  light.autoUpdateExtends = true;

  const shadows = new ShadowGenerator(ATMOSPHERE_SETTINGS.shadowMapSize, light);
  shadows.useBlurExponentialShadowMap = true;
  shadows.blurKernel = 24;
  shadows.bias = 0.00035;
  shadows.normalBias = 0.02;
  shadows.darkness = 0.18;

  return { light, shadows };
}
