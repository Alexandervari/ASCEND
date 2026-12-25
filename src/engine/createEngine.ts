import { WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";

export async function createEngine(canvas: HTMLCanvasElement): Promise<WebGPUEngine> {
  const supported = await WebGPUEngine.IsSupportedAsync;

  if (!supported) {
    throw new Error(
      "WebGPU is unavailable. Enable hardware acceleration and use a browser with WebGPU support."
    );
  }

  const engine = new WebGPUEngine(canvas, {
    antialias: true,
    adaptToDeviceRatio: true,
    powerPreference: "high-performance"
  });

  await engine.initAsync();
  engine.setHardwareScalingLevel(1);

  return engine;
}