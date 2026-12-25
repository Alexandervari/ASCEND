import "./styles.css";
import { GameApp } from "./app/GameApp";

const canvas = document.querySelector<HTMLCanvasElement>("#game-canvas");

if (!canvas) {
  throw new Error("ASCEND game canvas is missing.");
}

const app = new GameApp(canvas);

void app.initialize();
