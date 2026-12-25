import type { Scene } from "@babylonjs/core";
import { WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";
import { createEngine } from "../engine/createEngine";
import { createGameScene } from "../scene/createGameScene";

export class GameApp {
  private engine: WebGPUEngine | null = null;
  private scene: Scene | null = null;

  private readonly renderFrame = (): void => {
    if (this.scene && !this.scene.isDisposed) {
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

  constructor(private readonly canvas: HTMLCanvasElement) {}

  async initialize(): Promise<void> {
    try {
      this.engine = await createEngine(this.canvas);
      this.scene = createGameScene(this.engine, this.canvas);

      this.engine.runRenderLoop(this.renderFrame);
      window.addEventListener("resize", this.resize);
      window.addEventListener("pagehide", this.dispose, { once: true });

      this.engine.resize();
    } catch (error) {
      this.dispose();
      console.error("ASCEND initialization failed.", error);
    }
  }
}
