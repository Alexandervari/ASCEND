import "./styles.css";
import { GameApp } from "./app/GameApp";

const root = document.querySelector<HTMLDivElement>("#interface-root");
const canvas = document.querySelector<HTMLCanvasElement>("#game-canvas");

if (!root || !canvas) {
  throw new Error("ASCEND application elements are missing.");
}

const app = new GameApp(canvas, root);

void app.initialize();