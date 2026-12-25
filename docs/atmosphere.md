# ASCEND Atmosphere

The atmosphere is a native ASCEND rendering system built for Babylon.js, WebGPU, and WGSL. It does not depend on STRADA source code or external sky images for its visible appearance.

## Architecture

- `atmosphereSettings.ts` is the shared source of truth for sun direction, cloud coverage, cloud drift, fog density, environment intensity, and shadow resolution.
- `shaders/skyAtmosphere.wgsl.ts` renders the procedural sky gradient, horizon haze, solar disc, solar halo, and animated cloud layer.
- `createEnvironment.ts` owns the sky dome, shader uniforms, HDR environment lighting, and distance fog.
- `createSunSystem.ts` creates the directional light and shadow generator using the same sun direction as the sky shader.

## Rendering

The visible sky is procedural. The Poly Haven HDRI is used only as an environment-lighting and reflection source; it is not the visible sky background.

Clouds are generated from layered procedural noise and integrated with an eight-step view-ray sampling pass. The cloud layer follows the camera's altitude so it remains present as the player climbs. Cloud motion is driven by shader time and a shared speed setting.

The visible sun disc and directional light use one shared direction vector. This keeps the sky appearance, direct lighting, and shadow direction aligned.

## Current Scope

The current implementation provides a procedural daytime sky, animated cloud layer, solar disc and halo, directional sunlight, filtered shadows, environment reflections, and exponential distance fog.

It is not yet a full physical atmosphere simulation. Cloud shadows on the terrain, weather transitions, a day-night cycle, and clouds that physically intersect world geometry are future systems.

## Performance

The cloud pass uses three noise octaves and eight ray samples. The shadow map is configured at 1024 pixels to keep the initial quality/performance balance suitable for integrated graphics. These settings can be tuned after testing on target hardware.
