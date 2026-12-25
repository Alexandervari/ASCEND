import {
  AbstractMesh,
  Color3,
  PBRMaterial,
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
  { id: "modular_fire_escape", position: new Vector3(-12, 0, 5), maxDimension: 12, rotationY: -0.25 },
  { id: "modular_factory_facade", position: new Vector3(-34, 0, 25), maxDimension: 32, rotationY: 0.12 },
  { id: "modular_urban_apartments_facade", position: new Vector3(35, 0, 30), maxDimension: 34, rotationY: -0.12 },
  { id: "modular_chainlink_fence", position: new Vector3(-15, 0, -5), maxDimension: 15, rotationY: 0.05 },
  { id: "modular_industrial_pipes_01", position: new Vector3(13, 0, 11), maxDimension: 13, rotationY: 0.35 },
  { id: "modular_wooden_pier", position: new Vector3(14, 0, -8), maxDimension: 16, rotationY: Math.PI * 0.5 },
  { id: "Barrel_01", position: new Vector3(5, 0, 5), maxDimension: 1.8 }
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

function prepareAssetMaterials(scene: Scene, meshes: AbstractMesh[]): void {
  for (const mesh of meshes) {
    const material = mesh.material;
    if (!(material instanceof PBRMaterial)) {
      continue;
    }

    material.albedoColor = Color3.White();
    material.metallic = Math.min(material.metallic, 0.12);
    material.roughness = Math.max(material.roughness, 0.72);

    if (!material.albedoTexture) {
      material.albedoColor = new Color3(0.68, 0.7, 0.72);
      material.emissiveColor = new Color3(0.045, 0.05, 0.055);
    }

    if (scene.environmentTexture) {
      material.environmentTexture = scene.environmentTexture;
      material.environmentIntensity = Math.max(material.environmentIntensity, 1);
    }
  }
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

  prepareAssetMaterials(scene, imported.meshes);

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
