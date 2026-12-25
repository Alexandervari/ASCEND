import {
  Camera,
  Color3,
  HDRCubeTexture,
  MeshBuilder,
  Scene,
  ShaderMaterial
} from "@babylonjs/core";
import { ShaderStore } from "@babylonjs/core/Engines/shaderStore";
import { ShaderLanguage } from "@babylonjs/core/Materials/shaderLanguage";
import { ATMOSPHERE_SETTINGS, getSunDirection } from "./atmosphereSettings";
import { skyFragmentShader, skyVertexShader } from "./shaders/skyAtmosphere.wgsl.ts";

const ENVIRONMENT_URL = "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/kloppenheim_05_puresky_2k.hdr";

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
  scene.environmentIntensity = ATMOSPHERE_SETTINGS.environmentIntensity;

  ShaderStore.ShadersStoreWGSL["ascendSkyVertexShader"] = skyVertexShader;
  ShaderStore.ShadersStoreWGSL["ascendSkyPixelShader"] = skyFragmentShader;

  const sunDirection = getSunDirection();
  const skyMaterial = new ShaderMaterial(
    "ascend-atmosphere-material",
    scene,
    {
      vertex: "ascendSky",
      fragment: "ascendSky"
    },
    {
      attributes: ["position"],
      uniforms: ["sunDirection", "cameraPosition", "time", "cloudCoverage", "cloudSpeed"],
      uniformBuffers: ["Scene", "Mesh"],
      shaderLanguage: ShaderLanguage.WGSL
    }
  );

  skyMaterial.backFaceCulling = false;
  skyMaterial.disableDepthWrite = true;
  skyMaterial.fogEnabled = false;
  skyMaterial.setVector3("sunDirection", sunDirection);
  skyMaterial.setVector3("cameraPosition", camera.globalPosition);
  skyMaterial.setFloat("time", 0);
  skyMaterial.setFloat("cloudCoverage", ATMOSPHERE_SETTINGS.cloudCoverage);
  skyMaterial.setFloat("cloudSpeed", ATMOSPHERE_SETTINGS.cloudSpeed);

  const skyDome = MeshBuilder.CreateSphere("ascend-sky-dome", {
    diameter: ATMOSPHERE_SETTINGS.skyDomeDiameter,
    segments: 48
  }, scene);

  skyDome.position.copyFrom(camera.globalPosition);
  skyDome.material = skyMaterial;
  skyDome.isPickable = false;
  skyDome.checkCollisions = false;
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
  scene.fogDensity = ATMOSPHERE_SETTINGS.fogDensity;
  scene.fogColor = new Color3(0.62, 0.72, 0.84);
}
