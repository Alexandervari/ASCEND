# Poly Haven Assets for ASCEND

This folder is populated by the local Poly Haven importer.

Run from the repository root:

```bash
npm run assets:polyhaven
```

The importer downloads glTF models and all referenced files at 2K where available, falling back to 1K. It stores each asset in its own folder under `public/assets/polyhaven/` and writes an asset manifest.

To replace existing downloads:

```bash
npm run assets:polyhaven -- --force
```

## Initial City / Industrial set

| Asset | Intended use | Source |
| --- | --- | --- |
| Modular Fire Escape | Climbable stairs, ladders and landings | https://polyhaven.com/a/modular_fire_escape |
| Modular Factory Facade | Industrial vertical backdrop | https://polyhaven.com/a/modular_factory_facade |
| Modular Urban Apartments Facade | Distant city backdrop | https://polyhaven.com/a/modular_urban_apartments_facade |
| Modular Chainlink Fence | Barriers and rooftop dressing | https://polyhaven.com/a/modular_chainlink_fence |
| Modular Industrial Pipes 01 | Industrial details and route dressing | https://polyhaven.com/a/modular_industrial_pipes_01 |
| Modular Wooden Pier | Modular platform structure | https://polyhaven.com/a/modular_wooden_pier |
| Barrel 01 | Small environment prop | https://polyhaven.com/a/Barrel_01 |

All downloaded Poly Haven assets are CC0. The importer uses the public Poly Haven API with an ASCEND-specific User-Agent. The API is used only during development-time asset acquisition; downloaded assets are stored locally with the game.

The downloaded files are intentionally excluded from Git because source models and textures can be large. Each developer downloads the same selected assets locally with the importer. The imported models are source assets, not a finished level. Their scale, pivots, collision meshes, materials and placement must be reviewed in Blender before they are used as gameplay geometry.

Poly Haven: https://polyhaven.com
License: https://polyhaven.com/license
API documentation: https://polyhaven.com/our-api
