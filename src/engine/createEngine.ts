import { WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";

export async function createEngine(canvas: HTMLCanvasElement): Promise<WebGPUEngine> {
  if (!("gpu" in navigator)) {
    throw new Error("WebGPU is not available in this browser. Use a browser with WebGPU enabled.");
  }

  const supported = await WebGPUEngine.IsSupportedAsync;

  if (!supported) {
    throw new Error("WebGPU is unavailable on this device. Check browser support and graphics acceleration.");
  }

  const engine = new WebGPUEngine(canvas, {
    antialias: true,
    adaptToDeviceRatio: true,
    powerPreference: "high-performance"
  });

  try {
    await engine.initAsync();
    engine.resize();
    return engine;
  } catch (error) {
    engine.dispose();
    throw error;
  }
}
