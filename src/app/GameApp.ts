import { createEngine } from "../engine/createEngine";
import { createMenuScene } from "../scene/createMenuScene";
import { LoadingScreen } from "../ui/LoadingScreen";
import { MainMenu } from "../ui/MainMenu";

export class GameApp {
  private readonly loadingScreen: LoadingScreen;
  private readonly mainMenu: MainMenu;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly interfaceRoot: HTMLElement
  ) {
    this.loadingScreen = new LoadingScreen(interfaceRoot);
    this.mainMenu = new MainMenu(interfaceRoot);
  }

  async initialize(): Promise<void> {
    this.loadingScreen.show("INITIALIZING GRAPHICS");

    try {
      const engine = await createEngine(this.canvas);
      const scene = createMenuScene(engine, this.canvas);

      this.loadingScreen.show("PREPARING ASCEND");
      await scene.whenReadyAsync();

      engine.runRenderLoop(() => {
        if (!scene.isDisposed()) {
          scene.render();
        }
      });

      window.addEventListener("resize", () => engine.resize());

      this.loadingScreen.hide();
      this.mainMenu.show();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "An unknown initialization error occurred.";

      this.loadingScreen.showError(message);
    }
  }
}