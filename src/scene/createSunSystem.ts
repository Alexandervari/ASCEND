import {
  Color3,
  DirectionalLight,
  Scene,
  ShadowGenerator,
  Vector3
} from "@babylonjs/core";

export interface SunSystem {
  light: DirectionalLight;
  shadows: ShadowGenerator;
}

export function createSunSystem(scene: Scene): SunSystem {
  const sunPosition = new Vector3(-240, 570, 340);
  const lightDirection = new Vector3(0.36, -0.86, -0.36).normalize();

  const light = new DirectionalLight("sun-light", lightDirection, scene);
  light.position.copyFrom(sunPosition);
  light.intensity = 2.35;
  light.diffuse = new Color3(1, 0.86, 0.7);
  light.specular = new Color3(1, 0.91, 0.78);
  light.autoUpdateExtends = true;

  const shadows = new ShadowGenerator(1024, light);
  shadows.useBlurExponentialShadowMap = true;
  shadows.blurKernel = 16;
  shadows.bias = 0.0004;
  shadows.normalBias = 0.015;
  shadows.darkness = 0.22;

  return { light, shadows };
}
