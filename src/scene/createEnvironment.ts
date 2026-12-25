import {
  Camera,
  HDRCubeTexture,
  MeshBuilder,
  Scene,
  ShaderMaterial,
  Vector3
} from "@babylonjs/core";
import { ShaderStore } from "@babylonjs/core/Engines/shaderStore";
import { ShaderLanguage } from "@babylonjs/core/Materials/shaderLanguage";
import { skyFragmentShader, skyVertexShader } from "./shaders/skyAtmosphere.wgsl.ts";

const ENVIRONMENT_URL = "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/kloppenheim_05_puresky_2k.hdr";
const SUN_DIRECTION = new Vector3(-0.36, 0.86, 0.36).normalize();

export function createEnvironment(scene: Scene, camera: Camera): void {
  const environmentTexture = new HDRCubeTexture(
    ENVIRONMENT_URL,
    scene,
    512,
    false,
    true,
    false,
    true,
    undefined,
    (message, exception) => {
      console.error("ASCEND environment HDRI failed to load.", message, exception);
    }
  );

  scene.environmentTexture = environmentTexture;
  scene.environmentIntensity = 0.62;

  ShaderStore.ShadersStoreWGSL["ascendSkyVertexShader"] = skyVertexShader;
  ShaderStore.ShadersStoreWGSL["ascendSkyPixelShader"] = skyFragmentShader;

  const skyMaterial = new ShaderMaterial(
    "ascend-atmosphere-material",
    scene,
    {
      vertex: "ascendSky",
      fragment: "ascendSky"
    },
    {
      attributes: ["position"],
      uniforms: ["sunDirection", "cameraPosition", "time", "cloudCoverage"],
      uniformBuffers: ["Scene", "Mesh"],
      shaderLanguage: ShaderLanguage.WGSL
    }
  );

  skyMaterial.backFaceCulling = false;
  skyMaterial.disableDepthWrite = true;
  skyMaterial.disableLighting = true;
  skyMaterial.fogEnabled = false;
  skyMaterial.setVector3("sunDirection", SUN_DIRECTION);
  skyMaterial.setVector3("cameraPosition", camera.globalPosition);
  skyMaterial.setFloat("time", 0);
  skyMaterial.setFloat("cloudCoverage", 0.43);

  const skyDome = MeshBuilder.CreateSphere("ascend-sky-dome", {
    diameter: 1800,
    segments: 48
  }, scene);

  skyDome.position.copyFrom(camera.globalPosition);
  skyDome.material = skyMaterial;
  skyDome.isPickable = false;
  skyDome.receiveShadows = false;
  skyDome.infiniteDistance = true;
  skyDome.renderingGroupId = 0;

  scene.onBeforeRenderObservable.add(() => {
    const cameraPosition = camera.globalPosition;
    skyDome.position.copyFrom(cameraPosition);
    skyMaterial.setVector3("cameraPosition", cameraPosition);
    skyMaterial.setFloat("time", performance.now() * 0.001);
  });

  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.00072;
  scene.fogColor.set(0.58, 0.68, 0.8);
}
