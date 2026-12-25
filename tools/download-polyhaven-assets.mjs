import { createWriteStream } from "node:fs";
import { access, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";

const API_ROOT = "https://api.polyhaven.com";
const OUTPUT_ROOT = path.resolve("public/assets/polyhaven");
const RESOLUTIONS = ["2k", "1k"];

const ASSETS = [
  { id: "modular_fire_escape", role: "climbing-structure" },
  { id: "modular_factory_facade", role: "industrial-backdrop" },
  { id: "modular_urban_apartments_facade", role: "city-backdrop" },
  { id: "modular_chainlink_fence", role: "barriers" },
  { id: "modular_industrial_pipes_01", role: "industrial-details" },
  { id: "modular_wooden_pier", role: "platform-structure" },
  { id: "Barrel_01", role: "environment-prop" }
];

const userAgent = "ASCEND-AssetImporter/0.1 (https://github.com/Alexandervari/ASCEND; Babylon.js WebGPU climbing game)";
const force = process.argv.includes("--force");

async function requestJson(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": userAgent, "Accept": "application/json" },
    signal: AbortSignal.timeout(60000)
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status} ${response.statusText} - ${url}`);
  }

  return response.json();
}

function findGltfFile(fileTree) {
  for (const resolution of RESOLUTIONS) {
    const bucket = fileTree?.gltf?.[resolution];
    if (!bucket) continue;

    if (bucket.gltf?.url) {
      return { resolution, file: bucket.gltf };
    }

    for (const candidate of Object.values(bucket)) {
      if (candidate?.url && /\.gltf(?:$|\?)/i.test(candidate.url)) {
        return { resolution, file: candidate };
      }
    }
  }

  const candidates = [];
  const visit = (value, trail = []) => {
    if (!value || typeof value !== "object") return;
    if (typeof value.url === "string" && /\.gltf(?:$|\?)/i.test(value.url)) {
      candidates.push({ trail, file: value });
      return;
    }
    for (const [key, child] of Object.entries(value)) {
      visit(child, [...trail, key]);
    }
  };

  visit(fileTree?.gltf);
  const fallback = candidates.find(item => RESOLUTIONS.some(resolution => item.trail.includes(resolution))) ?? candidates[0];

  if (!fallback) {
    throw new Error("No downloadable glTF file was found in the Poly Haven file list.");
  }

  const resolution = fallback.trail.find(value => RESOLUTIONS.includes(value)) ?? "source";
  return { resolution, file: fallback.file };
}

function safeRelativePath(value) {
  const normalized = path.normalize(value).replace(/^([/\\])+/, "");
  if (!normalized || normalized.startsWith("..") || path.isAbsolute(normalized)) {
    throw new Error(`Unsafe asset path: ${value}`);
  }
  return normalized;
}

function fileNameFromUrl(url) {
  return decodeURIComponent(new URL(url).pathname.split("/").pop() || "asset.bin");
}

async function downloadFile(url, destination) {
  await mkdir(path.dirname(destination), { recursive: true });

  if (!force) {
    try {
      await access(destination);
      return { path: destination, skipped: true };
    } catch {
    }
  }

  const response = await fetch(url, {
    headers: { "User-Agent": userAgent },
    signal: AbortSignal.timeout(180000)
  });

  if (!response.ok || !response.body) {
    throw new Error(`Download failed: ${response.status} ${response.statusText} - ${url}`);
  }

  await pipeline(Readable.fromWeb(response.body), createWriteStream(destination));
  return { path: destination, skipped: false };
}

async function downloadAsset(asset) {
  const assetDirectory = path.join(OUTPUT_ROOT, asset.id);
  await mkdir(assetDirectory, { recursive: true });

  const fileTree = await requestJson(`${API_ROOT}/files/${encodeURIComponent(asset.id)}`);
  const selected = findGltfFile(fileTree);
  const mainName = fileNameFromUrl(selected.file.url);
  const mainPath = path.join(assetDirectory, mainName);
  const downloaded = [];

  downloaded.push(await downloadFile(selected.file.url, mainPath));

  const includes = Object.entries(selected.file.include ?? {});
  for (const [relativeName, file] of includes) {
    if (!file?.url) continue;
    const relativePath = safeRelativePath(relativeName);
    const destination = path.join(assetDirectory, relativePath);
    downloaded.push(await downloadFile(file.url, destination));
  }

  const metadata = {
    id: asset.id,
    role: asset.role,
    resolution: selected.resolution,
    format: "gltf",
    entry: mainName,
    source: `https://polyhaven.com/a/${asset.id}`,
    license: "CC0",
    files: downloaded.map(item => path.relative(assetDirectory, item.path).replaceAll(path.sep, "/"))
  };

  await writeFile(
    path.join(assetDirectory, "asset.json"),
    JSON.stringify(metadata, null, 2) + "\n",
    "utf8"
  );

  const count = downloaded.filter(item => !item.skipped).length;
  console.log(`${asset.id}: ${count} downloaded, ${downloaded.length - count} already present (${selected.resolution})`);
  return metadata;
}

async function main() {
  await mkdir(OUTPUT_ROOT, { recursive: true });

  const manifestPath = path.join(OUTPUT_ROOT, "manifest.json");
  let previous = [];

  try {
    previous = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch {
  }

  const results = [];
  for (const asset of ASSETS) {
    try {
      results.push(await downloadAsset(asset));
    } catch (error) {
      console.error(`Failed ${asset.id}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const merged = new Map(previous.map(item => [item.id, item]));
  for (const item of results) merged.set(item.id, item);

  await writeFile(manifestPath, JSON.stringify([...merged.values()], null, 2) + "\n", "utf8");

  if (results.length !== ASSETS.length) {
    process.exitCode = 1;
    console.error(`Completed with ${ASSETS.length - results.length} asset errors. Re-run the command after checking the messages above.`);
    return;
  }

  console.log(`Poly Haven import complete: ${results.length} assets are ready in ${OUTPUT_ROOT}`);
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
