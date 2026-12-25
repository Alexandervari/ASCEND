import "./styles.css";
import { StudioApp } from "./app/StudioApp";

const canvas = document.querySelector<HTMLCanvasElement>("#scene-canvas");
const status = document.querySelector<HTMLElement>("#render-status");
const resetButton = document.querySelector<HTMLButtonElement>("#reset-view");

if (!canvas || !status || !resetButton) {
  throw new Error("Studio interface is incomplete.");
}

const studio = new StudioApp(canvas, status);
studio.initialize();

resetButton.addEventListener("click", () => studio.resetView());
window.addEventListener("pagehide", () => studio.dispose(), { once: true });
