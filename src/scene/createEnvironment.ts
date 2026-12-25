import { Color3, HDRCubeTexture, Scene } from "@babylonjs/core";

const ENVIRONMENT_URL = "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/kloppenheim_05_puresky_2k.hdr";

export function createEnvironment(scene: Scene): void {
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
  scene.environmentIntensity = 0.8;
  scene.createDefaultSkybox(environmentTexture, true, 1200, 0.02, false);

  scene.fogMode = Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.0012;
  scene.fogColor = new Color3(0.56, 0.68, 0.82);
}