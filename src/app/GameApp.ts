import type { Scene } from "@babylonjs/core";
import { WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";
import { createEngine } from "../engine/createEngine";
import { createGameScene } from "../scene/createGameScene";
import { LoadingScreen } from "../ui/LoadingScreen";

export class GameApp {
  private readonly loadingScreen: LoadingScreen;
  private engine: WebGPUEngine | null = null;
  private scene: Scene | null = null;

  private readonly renderFrame = (): void => {
    if (this.scene && !this.scene.isDisposed()) {
      this.scene.render();
    }
  };

  private readonly resize = (): void => {
    this.engine?.resize();
  };

  private readonly dispose = (): void => {
    window.removeEventListener("resize", this.resize);

    if (this.engine) {
      this.engine.stopRenderLoop(this.renderFrame);
    }

    this.scene?.dispose();
    this.engine?.dispose();

    this.scene = null;
    this.engine = null;
  };

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly interfaceRoot: HTMLElement
  ) {
    this.loadingScreen = new LoadingScreen(interfaceRoot);
  }

  async initialize(): Promise<void> {
    this.loadingScreen.show("INITIALIZING WEBGPU");

    try {
      this.engine = await createEngine(this.canvas);
      this.scene = createGameScene(this.engine, this.canvas);

      this.loadingScreen.show("BUILDING GAME SCENE");
      await this.scene.whenReadyAsync();

      this.engine.runRenderLoop(this.renderFrame);
      window.addEventListener("resize", this.resize);
      window.addEventListener("pagehide", this.dispose, { once: true });

      this.engine.resize();
      this.loadingScreen.hide();
    } catch (error) {
      this.dispose();

      const message = error instanceof Error
        ? error.message
        : "An unknown initialization error occurred.";

      this.loadingScreen.showError(message);
    }
  }
}
