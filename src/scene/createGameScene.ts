import {
  Color3,
  Color4,
  FreeCamera,
  HemisphericLight,
  MeshBuilder,
  PBRMaterial,
  Scene,
  Vector3,
  WebGPUEngine
} from "@babylonjs/core";
import { createEnvironment } from "./createEnvironment";
import { createPolyHavenEnvironment } from "./createPolyHavenEnvironment";
import { createSunSystem } from "./createSunSystem";

export function createGameScene(engine: WebGPUEngine, canvas: HTMLCanvasElement): Scene {
  const scene = new Scene(engine);
  scene.clearColor = new Color4(0.56, 0.68, 0.82, 1);
  const camera = new FreeCamera("game-camera", new Vector3(12, 10, -19), scene);
  camera.setTarget(new Vector3(0, 4, 0));
  camera.attachControl(canvas, true);
  camera.speed = 0.45;
  camera.angularSensibility = 3500;
  camera.minZ = 0.1;
  camera.maxZ = 1200;

  createEnvironment(scene, camera);
  void createPolyHavenEnvironment(scene).catch(error => {
    console.error("ASCEND Poly Haven environment initialization failed.", error);
  });

  const ambientLight = new HemisphericLight("ambient-light", new Vector3(0, 1, 0), scene);
  ambientLight.intensity = 0.8;
  ambientLight.diffuse = new Color3(0.72, 0.82, 1);
  ambientLight.groundColor = new Color3(0.12, 0.16, 0.23);

  const sunSystem = createSunSystem(scene);

  const platformMaterial = new PBRMaterial("platform-material", scene);
  platformMaterial.albedoColor = new Color3(0.16, 0.23, 0.34);
  platformMaterial.metallic = 0.42;
  platformMaterial.roughness = 0.58;

  const accentMaterial = new PBRMaterial("accent-material", scene);
  accentMaterial.albedoColor = new Color3(0.06, 0.62, 0.86);
  accentMaterial.emissiveColor = new Color3(0.015, 0.12, 0.2);
  accentMaterial.metallic = 0.35;
  accentMaterial.roughness = 0.3;

  const ground = MeshBuilder.CreateGround("starting-platform", {
    width: 12,
    height: 12,
    subdivisions: 2
  }, scene);
  ground.position.y = 0;
  ground.material = platformMaterial;

  for (let index = 0; index < 8; index += 1) {
    const height = 1.4 + index * 1.65;
    const width = Math.max(2.2, 4.8 - index * 0.28);
    const platform = MeshBuilder.CreateBox(`climb-platform-${index}`, {
      width,
      height: 0.35,
      depth: 3.2
    }, scene);

    platform.position.set(
      Math.sin(index * 0.95) * 3.1,
      height,
      Math.cos(index * 0.8) * 2.2
    );
    platform.rotation.y = index * 0.17;
    platform.material = platformMaterial;

    const marker = MeshBuilder.CreateBox(`platform-marker-${index}`, {
      width: width * 0.7,
      height: 0.055,
      depth: 0.08
    }, scene);
    marker.position.set(
      platform.position.x,
      height + 0.205,
      platform.position.z - 1.35
    );
    marker.rotation.y = platform.rotation.y;
    marker.material = accentMaterial;
  }

  const tower = MeshBuilder.CreateBox("vertical-tower", {
    width: 1.5,
    height: 24,
    depth: 1.5
  }, scene);
  tower.position.set(-6.5, 11, 4.5);
  tower.material = platformMaterial;

  for (const mesh of scene.meshes) {
    if (mesh.name === "ascend-sky-dome") {
      continue;
    }

    mesh.receiveShadows = true;
    sunSystem.shadows.addShadowCaster(mesh);
  }

  return scene;
}