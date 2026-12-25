export const skyVertexShader = `
#include<sceneUboDeclaration>
#include<meshUboDeclaration>

varying vWorldPosition : vec3<f32>;

@vertex
fn main(input : VertexInputs) -> FragmentInputs {
    let worldPosition = mesh.world * vec4<f32>(vertexInputs.position, 1.0);
    vertexOutputs.position = scene.viewProjection * worldPosition;
    vertexOutputs.vWorldPosition = worldPosition.xyz;
}
`;

export const skyFragmentShader = `
varying vWorldPosition : vec3<f32>;

uniform sunDirection : vec3<f32>;
uniform cameraPosition : vec3<f32>;
uniform time : f32;
uniform cloudCoverage : f32;

fn hash21(p: vec2<f32>) -> f32 {
    let h = vec3<f32>(p.x, p.y, p.x) * 0.1031;
    let q = fract(h);
    let d = dot(q, vec3<f32>(q.y, q.z, q.x) + vec3<f32>(33.33));
    return fract((q.x + q.y) * (q.z + d));
}

fn noise2(p: vec2<f32>) -> f32 {
    let cell = floor(p);
    let local = fract(p);
    let blend = local * local * (vec2<f32>(3.0) - 2.0 * local);
    let a = hash21(cell);
    let b = hash21(cell + vec2<f32>(1.0, 0.0));
    let c = hash21(cell + vec2<f32>(0.0, 1.0));
    let d = hash21(cell + vec2<f32>(1.0, 1.0));
    return mix(mix(a, b, blend.x), mix(c, d, blend.x), blend.y);
}

fn cloudFbm(p: vec2<f32>) -> f32 {
    var position = p;
    var amplitude = 0.55;
    var value = 0.0;
    for (var octave = 0; octave < 4; octave = octave + 1) {
        value += noise2(position) * amplitude;
        position = position * 2.03 + vec2<f32>(17.17, 9.23);
        amplitude *= 0.5;
    }
    return value / 0.9375;
}

fn cloudDensity(worldPosition: vec3<f32>) -> f32 {
    let layerHeight = clamp((worldPosition.y - 142.0) / 86.0, 0.0, 1.0);
    let verticalProfile = smoothstep(0.0, 0.16, layerHeight) * (1.0 - smoothstep(0.68, 1.0, layerHeight));
    let drift = vec2<f32>(uniforms.time * 0.0045, uniforms.time * 0.0018);
    let cloudUv = worldPosition.xz * 0.00175 + drift;
    let broadShape = cloudFbm(cloudUv);
    let detail = cloudFbm(cloudUv * 2.8 + vec2<f32>(8.7, 3.4));
    let shape = broadShape * 0.78 + detail * 0.22;
    let density = smoothstep(uniforms.cloudCoverage, uniforms.cloudCoverage + 0.2, shape);
    return density * verticalProfile * 1.25;
}

@fragment
fn main(input : FragmentInputs) -> FragmentOutputs {
    let rayDirection = normalize(fragmentInputs.vWorldPosition - uniforms.cameraPosition);
    let sunDirection = normalize(uniforms.sunDirection);
    let sunAlignment = max(dot(rayDirection, sunDirection), 0.0);
    let elevation = max(rayDirection.y, 0.0);

    let horizonColor = vec3<f32>(0.72, 0.78, 0.86);
    let zenithColor = vec3<f32>(0.12, 0.34, 0.66);
    let skyGradient = pow(elevation, 0.62);
    var skyColor = mix(horizonColor, zenithColor, skyGradient);

    let lowerSky = vec3<f32>(0.24, 0.29, 0.38);
    skyColor = mix(lowerSky, skyColor, smoothstep(-0.12, 0.035, rayDirection.y));

    let horizonHaze = exp(-abs(rayDirection.y) * 8.0);
    skyColor = mix(skyColor, vec3<f32>(0.86, 0.76, 0.64), horizonHaze * 0.17);

    let sunDisc = smoothstep(0.99945, 0.99982, sunAlignment);
    let sunHalo = exp((sunAlignment - 1.0) * 105.0);
    let mieScattering = pow(sunAlignment, 14.0) * 0.2;
    skyColor += vec3<f32>(1.0, 0.72, 0.43) * (sunHalo * 0.22 + mieScattering);
    skyColor = mix(skyColor, vec3<f32>(1.0, 0.91, 0.72), sunDisc);

    if (rayDirection.y > 0.012) {
        let cloudEntry = max((142.0 - uniforms.cameraPosition.y) / rayDirection.y, 0.0);
        let cloudExit = max((228.0 - uniforms.cameraPosition.y) / rayDirection.y, 0.0);
        if (cloudExit > cloudEntry) {
            var transmittance = 1.0;
            var accumulatedCloud = vec3<f32>(0.0);
            let cloudLight = 0.28 + 0.72 * max(dot(sunDirection, normalize(vec3<f32>(0.25, 0.9, -0.2))), 0.0);
            for (var stepIndex = 0; stepIndex < 14; stepIndex = stepIndex + 1) {
                let stepFraction = (f32(stepIndex) + 0.5) / 14.0;
                let distanceAlongRay = mix(cloudEntry, cloudExit, stepFraction);
                let samplePosition = uniforms.cameraPosition + rayDirection * distanceAlongRay;
                let density = cloudDensity(samplePosition);
                let sampleAlpha = 1.0 - exp(-density * 0.105);
                let forwardLight = pow(max(dot(rayDirection, sunDirection), 0.0), 5.0);
                let silverLining = pow(max(dot(normalize(vec3<f32>(samplePosition.x, 0.35, samplePosition.z)), sunDirection), 0.0), 5.0);
                let cloudBase = vec3<f32>(0.36, 0.43, 0.55);
                let cloudLit = vec3<f32>(1.0, 0.91, 0.76) * (cloudLight + forwardLight * 0.28 + silverLining * 0.18);
                let sampleColor = mix(cloudBase, cloudLit, 0.72);
                accumulatedCloud += sampleColor * sampleAlpha * transmittance;
                transmittance *= 1.0 - sampleAlpha;
            }
            skyColor = skyColor * transmittance + accumulatedCloud;
        }
    }

    let exposureMapped = skyColor / (skyColor + vec3<f32>(0.48));
    let color = pow(max(exposureMapped, vec3<f32>(0.0)), vec3<f32>(0.92));
    fragmentOutputs.color = vec4<f32>(color, 1.0);
}
`;
