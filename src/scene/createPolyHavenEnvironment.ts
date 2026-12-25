import {
  AbstractMesh,
  Scene,
  SceneLoader,
  TransformNode,
  Vector3
} from "@babylonjs/core";
import "@babylonjs/loaders/glTF";

type AssetManifestEntry = {
  id: string;
  role: string;
  entry: string;
};

type AssetPlacement = {
  id: string;
  position: Vector3;
  maxDimension: number;
  rotationY?: number;
};

const PLACEMENTS: AssetPlacement[] = [
  { id: "modular_fire_escape", position: new Vector3(-7, 0, 5), maxDimension: 9, rotationY: -0.35 },
  { id: "modular_factory_facade", position: new Vector3(-21, 1, 8), maxDimension: 23, rotationY: 0.2 },
  { id: "modular_urban_apartments_facade", position: new Vector3(22, 0, 12), maxDimension: 25, rotationY: -0.25 },
  { id: "modular_chainlink_fence", position: new Vector3(-9, 0, -7), maxDimension: 9, rotationY: 0.15 },
  { id: "modular_industrial_pipes_01", position: new Vector3(8, 1, 7), maxDimension: 8, rotationY: 0.5 },
  { id: "modular_wooden_pier", position: new Vector3(8, 0, -9), maxDimension: 10, rotationY: Math.PI * 0.5 },
  { id: "Barrel_01", position: new Vector3(3.5, 0, 2.5), maxDimension: 1.5 }
];

function getAssetBounds(meshes: AbstractMesh[]) {
  const visibleMeshes = meshes.filter(mesh => mesh.getTotalVertices() > 0);
  if (visibleMeshes.length === 0) {
    throw new Error("The imported asset contains no renderable meshes.");
  }

  for (const mesh of visibleMeshes) {
    mesh.computeWorldMatrix(true);
  }

  const minimum = new Vector3(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY);
  const maximum = new Vector3(Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.NEGATIVE_INFINITY);

  for (const mesh of visibleMeshes) {
    const bounds = mesh.getBoundingInfo().boundingBox;
    minimum.minimizeInPlace(bounds.minimumWorld);
    maximum.maximizeInPlace(bounds.maximumWorld);
  }

  return {
    minimum,
    maximum,
    center: minimum.clone().addInPlace(maximum).scaleInPlace(0.5)
  };
}

async function loadAsset(scene: Scene, asset: AssetManifestEntry, placement: AssetPlacement): Promise<void> {
  const rootUrl = `/assets/polyhaven/${asset.id}/`;
  const imported = await SceneLoader.ImportMeshAsync("", rootUrl, asset.entry, scene);
  const root = new TransformNode(`polyhaven-${asset.id}`, scene);

  for (const node of imported.transformNodes) {
    if (!node.parent) {
      node.parent = root;
    }
  }

  for (const mesh of imported.meshes) {
    if (!mesh.parent) {
      mesh.parent = root;
    }
  }

  root.rotation.y = placement.rotationY ?? 0;
  root.computeWorldMatrix(true);

  const initialBounds = getAssetBounds(imported.meshes);
  const size = initialBounds.maximum.subtract(initialBounds.minimum);
  const largestDimension = Math.max(size.x, size.y, size.z, 0.001);
  const scale = placement.maxDimension / largestDimension;
  root.scaling.setAll(scale);
  root.computeWorldMatrix(true);

  const scaledBounds = getAssetBounds(imported.meshes);
  const scaledHeight = scaledBounds.maximum.y - scaledBounds.minimum.y;
  const groundedCenter = placement.position.add(new Vector3(0, scaledHeight * 0.5, 0));
  root.position.copyFrom(groundedCenter.subtract(scaledBounds.center));
  root.computeWorldMatrix(true);

  for (const mesh of imported.meshes) {
    mesh.isPickable = false;
    mesh.checkCollisions = false;
    mesh.receiveShadows = true;
  }
}

export async function createPolyHavenEnvironment(scene: Scene): Promise<void> {
  const response = await fetch("/assets/polyhaven/manifest.json");
  if (!response.ok) {
    throw new Error(`Poly Haven manifest request failed: ${response.status}`);
  }

  const manifest = await response.json() as AssetManifestEntry[];
  const entries = new Map(manifest.map(asset => [asset.id, asset]));

  for (const placement of PLACEMENTS) {
    const asset = entries.get(placement.id);
    if (!asset) {
      console.warn(`ASCEND asset missing from manifest: ${placement.id}`);
      continue;
    }

    try {
      await loadAsset(scene, asset, placement);
      console.info(`ASCEND asset loaded: ${asset.id}`);
    } catch (error) {
      console.error(`ASCEND asset failed to load: ${asset.id}`, error);
    }
  }
}
