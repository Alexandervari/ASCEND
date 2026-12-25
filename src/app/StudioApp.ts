import {
  ACESFilmicToneMapping,
  AmbientLight,
  Color,
  DirectionalLight,
  GridHelper,
  Group,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  WebGLRenderer
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createProceduralRig } from "../character/createProceduralRig";

export class StudioApp {
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(38, 1, 0.1, 100);
  private readonly renderer: WebGLRenderer;
  private readonly controls: OrbitControls;
  private readonly rig: Group;
  private frameId = 0;
  private disposed = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly status: HTMLElement
  ) {
    this.renderer = new WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
    this.renderer.outputColorSpace = SRGBColorSpace;
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

    this.camera.position.set(3.8, 2.8, 5.6);
    this.camera.lookAt(0, 1.1, 0);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.target.set(0, 1.05, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 10;
    this.controls.maxPolarAngle = Math.PI * 0.48;

    this.scene.background = new Color("#171d27");
    this.scene.add(new HemisphereLight(0xdce8ff, 0x34313a, 2.1));

    const keyLight = new DirectionalLight(0xffe8d0, 3.2);
    keyLight.position.set(4, 7, 5);
    this.scene.add(keyLight);

    const fillLight = new DirectionalLight(0x8daeff, 1.1);
    fillLight.position.set(-4, 3, -3);
    this.scene.add(fillLight);

    const grid = new GridHelper(12, 24, 0x536176, 0x303b4c);
    grid.position.y = 0.005;
    this.scene.add(grid);

    this.rig = createProceduralRig();
    this.scene.add(this.rig);

    window.addEventListener("resize", this.resize);
    this.resize();
  }

  initialize(): void {
    this.status.textContent = "WEBGL 2 VIEWPORT READY";
    this.render();
  }

  resetView(): void {
    this.camera.position.set(3.8, 2.8, 5.6);
    this.controls.target.set(0, 1.05, 0);
    this.controls.update();
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.removeEventListener("resize", this.resize);
    this.controls.dispose();
    this.rig.traverse((object) => {
      const mesh = object as import("three").Mesh;
      if (mesh.isMesh) {
        mesh.geometry.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        materials.forEach((material) => material.dispose());
      }
    });
    this.renderer.dispose();
  }

  private readonly resize = (): void => {
    const width = this.canvas.clientWidth;
    const height = this.canvas.clientHeight;
    if (width === 0 || height === 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  };

  private readonly render = (): void => {
    if (this.disposed) return;
    this.frameId = requestAnimationFrame(this.render);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  };
}
