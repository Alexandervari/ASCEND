import {
  Color3,
  Color4,
  DirectionalLight,
  FreeCamera,
  HemisphericLight,
  MeshBuilder,
  PBRMaterial,
  Scene,
  Vector3,
  WebGPUEngine
} from "@babylonjs/core";

export function createMenuScene(
  engine: WebGPUEngine,
  canvas: HTMLCanvasElement
): Scene {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.025, 0.04, 0.075, 1);
  scene.environmentIntensity = 0.35;

  const camera = new FreeCamera("menu-camera", new Vector3(10, 8, -18), scene);
  camera.setTarget(new Vector3(0, 4, 0));
  camera.attachControl(canvas, true);
  camera.inputs.clear();

  const ambientLight = new HemisphericLight(
    "ambient-light",
    new Vector3(0, 1, 0),
    scene
  );
  ambientLight.intensity = 0.85;
  ambientLight.diffuse = new Color3(0.66, 0.76, 1);
  ambientLight.groundColor = new Color3(0.12, 0.16, 0.25);

  const keyLight = new DirectionalLight(
    "key-light",
    new Vector3(-0.5, -1, 0.35),
    scene
  );
  keyLight.position = new Vector3(8, 16, -10);
  keyLight.intensity = 2.2;

  const platformMaterial = new PBRMaterial("platform-material", scene);
  platformMaterial.albedoColor = new Color3(0.12, 0.2, 0.32);
  platformMaterial.metallic = 0.55;
  platformMaterial.roughness = 0.42;

  const accentMaterial = new PBRMaterial("accent-material", scene);
  accentMaterial.albedoColor = new Color3(0.08, 0.72, 0.95);
  accentMaterial.emissiveColor = new Color3(0.015, 0.22, 0.36);
  accentMaterial.metallic = 0.35;
  accentMaterial.roughness = 0.28;

  for (let index = 0; index < 7; index += 1) {
    const height = index * 2.15;
    const width = Math.max(1.8, 5.2 - index * 0.38);
    const platform = MeshBuilder.CreateBox(
      `platform-${index}`,
      { width, height: 0.38, depth: 3.2 },
      scene
    );

    platform.position = new Vector3(
      Math.sin(index * 1.1) * 2.3,
      height,
      Math.cos(index * 0.85) * 1.6
    );
    platform.rotation.y = index * 0.19;
    platform.material = platformMaterial;

    const marker = MeshBuilder.CreateBox(
      `platform-marker-${index}`,
      { width: width * 0.72, height: 0.045, depth: 0.055 },
      scene
    );
    marker.position = platform.position.add(new Vector3(0, 0.22, -1.62));
    marker.rotation.y = platform.rotation.y;
    marker.material = accentMaterial;
  }

  const towerMaterial = new PBRMaterial("tower-material", scene);
  towerMaterial.albedoColor = new Color3(0.16, 0.22, 0.34);
  towerMaterial.metallic = 0.72;
  towerMaterial.roughness = 0.34;

  const tower = MeshBuilder.CreateBox(
    "distant-tower",
    { width: 1.2, height: 19, depth: 1.2 },
    scene
  );
  tower.position = new Vector3(-5.5, 8, 3.5);
  tower.material = towerMaterial;

  return scene;
}