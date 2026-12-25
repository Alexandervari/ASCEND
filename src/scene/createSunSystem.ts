import {
  Color3,
  DirectionalLight,
  GlowLayer,
  MeshBuilder,
  Scene,
  ShadowGenerator,
  StandardMaterial,
  Vector3
} from "@babylonjs/core";

export interface SunSystem {
  light: DirectionalLight;
  shadows: ShadowGenerator;
}

export function createSunSystem(scene: Scene): SunSystem {
  const sunPosition = new Vector3(-24, 48, 34);
  const lightDirection = new Vector3(0.36, -0.86, -0.36).normalize();

  const light = new DirectionalLight("sun-light", lightDirection, scene);
  light.position = sunPosition;
  light.intensity = 2.8;
  light.diffuse = new Color3(1, 0.82, 0.57);
  light.specular = new Color3(1, 0.88, 0.68);
  light.autoUpdateExtends = true;

  const sunMaterial = new StandardMaterial("sun-disc-material", scene);
  sunMaterial.disableLighting = true;
  sunMaterial.emissiveColor = new Color3(1, 0.72, 0.32);
  sunMaterial.diffuseColor = new Color3(1, 0.72, 0.32);
  sunMaterial.specularColor = Color3.Black();
  sunMaterial.backFaceCulling = false;

  const sunDisc = MeshBuilder.CreateSphere("sun-disc", {
    diameter: 7,
    segments: 32
  }, scene);
  sunDisc.position.copyFrom(sunPosition);
  sunDisc.material = sunMaterial;
  sunDisc.isPickable = false;

  const glow = new GlowLayer("sun-glow", scene, {
    blurKernelSize: 64,
    mainTextureFixedSize: 512
  });
  glow.intensity = 0.85;
  glow.addIncludedOnlyMesh(sunDisc);

  const rayMaterial = new StandardMaterial("sun-ray-material", scene);
  rayMaterial.disableLighting = true;
  rayMaterial.emissiveColor = new Color3(1, 0.66, 0.28);
  rayMaterial.diffuseColor = new Color3(1, 0.66, 0.28);
  rayMaterial.specularColor = Color3.Black();
  rayMaterial.alpha = 0.055;
  rayMaterial.backFaceCulling = false;
  rayMaterial.disableDepthWrite = true;

  const rayOffsets = [-8, 0, 8];

  for (let index = 0; index < rayOffsets.length; index += 1) {
    const ray = MeshBuilder.CreateCylinder(`sun-ray-${index}`, {
      height: 42,
      diameterTop: 0.12,
      diameterBottom: index === 1 ? 5.5 : 3.2,
      tessellation: 24
    }, scene);

    ray.position.set(
      sunPosition.x + rayOffsets[index],
      sunPosition.y - 25,
      sunPosition.z + index * 2
    );
    ray.rotation.z = 0.16 + index * 0.035;
    ray.material = rayMaterial;
    ray.isPickable = false;
  }

  const shadows = new ShadowGenerator(2048, light);
  shadows.useBlurExponentialShadowMap = true;
  shadows.blurKernel = 24;
  shadows.bias = 0.0005;
  shadows.normalBias = 0.02;
  shadows.darkness = 0.28;

  return { light, shadows };
}
