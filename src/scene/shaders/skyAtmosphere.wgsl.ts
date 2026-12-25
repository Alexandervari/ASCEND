export const skyVertexShader = `
attribute position: vec3<f32>;
varying vDirection: vec3<f32>;

#include<sceneUboDeclaration>
#include<meshUboDeclaration>

@vertex
fn main(input: VertexInputs) -> FragmentInputs {
    vertexOutputs.position = scene.viewProjection * mesh.world * vec4<f32>(vertexInputs.position, 1.0);
    vertexOutputs.vDirection = vertexInputs.position;
}
`;

export const skyFragmentShader = `
varying vDirection: vec3<f32>;

uniform sunDirection: vec3<f32>;
uniform cameraPosition: vec3<f32>;
uniform time: f32;
uniform cloudCoverage: f32;
uniform cloudSpeed: f32;

fn hash21(position: vec2<f32>) -> f32 {
    var point = fract(vec3<f32>(position.x, position.y, position.x) * 0.1031);
    point += dot(point, point.yzx + vec3<f32>(33.33));
    return fract((point.x + point.y) * point.z);
}

fn noise2(position: vec2<f32>) -> f32 {
    let cell = floor(position);
    let local = fract(position);
    let blend = local * local * (vec2<f32>(3.0) - 2.0 * local);
    let a = hash21(cell);
    let b = hash21(cell + vec2<f32>(1.0, 0.0));
    let c = hash21(cell + vec2<f32>(0.0, 1.0));
    let d = hash21(cell + vec2<f32>(1.0, 1.0));
    return mix(mix(a, b, blend.x), mix(c, d, blend.x), blend.y);
}

fn cloudFbm(position: vec2<f32>) -> f32 {
    var point = position;
    var amplitude = 0.56;
    var value = 0.0;

    for (var octave = 0; octave < 3; octave = octave + 1) {
        value += noise2(point) * amplitude;
        point = point * 2.02 + vec2<f32>(17.17, 9.23);
        amplitude *= 0.5;
    }

    return value / 0.98;
}

fn cloudDensity(position: vec3<f32>, cloudBase: f32, cloudTop: f32) -> f32 {
    let height = clamp((position.y - cloudBase) / (cloudTop - cloudBase), 0.0, 1.0);
    let verticalShape = smoothstep(0.015, 0.2, height) * (1.0 - smoothstep(0.72, 1.0, height));
    let drift = vec2<f32>(uniforms.time * uniforms.cloudSpeed, uniforms.time * uniforms.cloudSpeed * 0.31);
    let uv = position.xz * 0.00135 + drift;
    let broadShape = cloudFbm(uv);
    let fineDetail = noise2(uv * 3.8 + vec2<f32>(8.7, 3.4));
    let cloudShape = broadShape * 0.88 + fineDetail * 0.12;
    let coverage = smoothstep(uniforms.cloudCoverage, uniforms.cloudCoverage + 0.19, cloudShape);
    return coverage * verticalShape * 1.35;
}

fn tonemapAces(color: vec3<f32>) -> vec3<f32> {
    let a = 2.51;
    let b = 0.03;
    let c = 2.43;
    let d = 0.59;
    let e = 0.14;
    return clamp((color * (a * color + vec3<f32>(b))) / (color * (c * color + vec3<f32>(d)) + vec3<f32>(e)), vec3<f32>(0.0), vec3<f32>(1.0));
}

@fragment
fn main(input: FragmentInputs) -> FragmentOutputs {
    let rayDirection = normalize(fragmentInputs.vDirection);
    let sunDirection = normalize(uniforms.sunDirection);
    let sunAlignment = max(dot(rayDirection, sunDirection), 0.0);
    let elevation = clamp(rayDirection.y, -1.0, 1.0);

    let horizonColor = vec3<f32>(0.72, 0.79, 0.88);
    let zenithColor = vec3<f32>(0.105, 0.31, 0.64);
    let skyGradient = pow(max(elevation, 0.0), 0.58);
    var skyColor = mix(horizonColor, zenithColor, skyGradient);

    let lowerSkyColor = vec3<f32>(0.19, 0.25, 0.36);
    skyColor = mix(lowerSkyColor, skyColor, smoothstep(-0.16, 0.025, elevation));

    let horizonHaze = exp(-abs(elevation) * 7.5);
    skyColor = mix(skyColor, vec3<f32>(0.88, 0.77, 0.65), horizonHaze * 0.2);

    let sunDisc = smoothstep(0.999981, 0.999991, sunAlignment);
    let sunHalo = exp((sunAlignment - 1.0) * 900.0);
    let wideGlow = exp((sunAlignment - 1.0) * 115.0);
    let mieScattering = pow(sunAlignment, 18.0) * 0.16;
    skyColor += vec3<f32>(1.0, 0.62, 0.36) * (sunHalo * 0.42 + wideGlow * 0.055 + mieScattering);
    skyColor = mix(skyColor, vec3<f32>(2.8, 2.35, 1.72), sunDisc);

    if (rayDirection.y > 0.018) {
        let cloudBase = uniforms.cameraPosition.y + 92.0;
        let cloudTop = cloudBase + 88.0;
        let cloudEntry = (cloudBase - uniforms.cameraPosition.y) / rayDirection.y;
        let cloudExit = (cloudTop - uniforms.cameraPosition.y) / rayDirection.y;

        if (cloudExit > cloudEntry) {
            var transmittance = 1.0;
            var cloudLight = vec3<f32>(0.0);
            let stepLength = (cloudExit - cloudEntry) / 8.0;
            let sunHeight = max(sunDirection.y, 0.0);
            let ambientCloud = vec3<f32>(0.37, 0.45, 0.57);
            let directCloud = vec3<f32>(1.0, 0.91, 0.79) * (0.48 + sunHeight * 0.52);
            let forwardScatter = pow(max(dot(-rayDirection, sunDirection), 0.0), 7.0);

            for (var stepIndex = 0; stepIndex < 8; stepIndex = stepIndex + 1) {
                let distanceAlongRay = cloudEntry + (f32(stepIndex) + 0.5) * stepLength;
                let samplePosition = uniforms.cameraPosition + rayDirection * distanceAlongRay;
                let density = cloudDensity(samplePosition, cloudBase, cloudTop);
                let sampleAlpha = 1.0 - exp(-density * stepLength * 0.008);

                let lighting = mix(ambientCloud, directCloud, 0.62);
                let silverLining = directCloud * forwardScatter * 0.2;
                let sampleColor = lighting + silverLining;

                cloudLight += sampleColor * sampleAlpha * transmittance;
                transmittance *= 1.0 - sampleAlpha;
            }

            skyColor = skyColor * transmittance + cloudLight;
        }
    }

    fragmentOutputs.color = vec4<f32>(tonemapAces(skyColor), 1.0);
}
`;
