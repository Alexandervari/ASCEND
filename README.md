# ASCEND

ASCEND is a 3D vertical climbing adventure built with Babylon.js, WebGPU, TypeScript, and Vite.

## Requirements

- Node.js 20.19+ or 22.12+
- A browser with WebGPU support
- Hardware acceleration enabled

## Development

```bash
npm install
npm run dev
```

## Validation

```bash
npm run typecheck
npm run build
```

## Production Preview

```bash
npm run preview
```

## Technology

- Babylon.js for the 3D engine
- WebGPU for rendering
- WGSL for custom GPU shaders
- TypeScript for application and gameplay systems
- Vite for development and production builds

## Current Milestone

The project now includes a direct 3D scene bootstrap, a procedural WGSL atmosphere, animated procedural clouds, a visible solar disc and halo, synchronized directional sunlight, filtered shadows, HDR environment lighting, and distance fog.

See [Atmosphere Architecture](docs/atmosphere.md) for the rendering design and current scope.
