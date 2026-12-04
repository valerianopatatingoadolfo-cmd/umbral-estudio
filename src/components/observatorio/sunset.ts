import * as THREE from "three";

export const sunDirection = new THREE.Vector3(-0.60, 0.19, 0.78).normalize();

const vertexShader = /* glsl */ `
  varying vec3 skyRay;

  void main() {
    skyRay = position;
    // Remove camera translation so the sun stays fixed through the entire flight.
    gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
    gl_Position.z = gl_Position.w;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 skyRay;
  uniform vec3 sun;
  uniform vec3 zenith;
  uniform vec3 horizon;
  uniform vec3 lowHorizon;
  uniform vec3 cloudShadow;
  uniform vec3 cloudLight;
  uniform float solarDisc;

  float hash(vec2 p) {
    vec3 h = fract(vec3(p.xyx) * 0.1031);
    h += dot(h, h.yzx + 33.33);
    return fract((h.x + h.y) * h.z);
  }

  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
      mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0)), f.x),
      f.y
    );
  }

  float cloudField(vec2 p) {
    mat2 turn = mat2(0.86, -0.50, 0.50, 0.86);
    float density = noise(p) * 0.57;
    p = turn * p * 2.03 + 6.37;
    density += noise(p) * 0.28;
    p = turn * p * 2.11 + 2.24;
    return density + noise(p) * 0.15;
  }

  void main() {
    vec3 ray = normalize(skyRay);
    float alignment = clamp(dot(ray, sun), 0.0, 1.0);
    float warmSide = pow(alignment, 4.0);
    float up = smoothstep(0.01, 0.73, ray.y);
    float horizonMist = exp(-abs(ray.y) * 9.0);

    // Strong forward scattering near the low sun and a cooler opposite horizon.
    vec3 color = mix(horizon, zenith, up);
    color = mix(color, lowHorizon, smoothstep(0.0, 0.50, -ray.y));
    color += vec3(0.30, 0.106, 0.027) * warmSide * (0.44 + 0.56 * horizonMist);
    color += vec3(0.86, 0.39, 0.107) * pow(alignment, 41.0);
    color += vec3(0.94, 0.62, 0.31) * pow(alignment, 265.0);

    float solarDiscTransmission = 1.0;
    if (ray.y > 0.012) {
      // Project two cloud strata into world space. The near deck is coarser;
      // the stretched high layer reads as thinner windblown cirrus.
      vec2 cloudPlane = vec2(dot(ray.xz, vec2(0.87, 0.49)), dot(ray.xz, vec2(-0.49, 0.87)));
      vec2 high = cloudPlane / (ray.y + 0.27) * vec2(1.68, 6.8) + vec2(1.2, 10.9);
      float veil = smoothstep(0.53, 0.74, noise(high) * 0.66 + noise(high * 2.14) * 0.34);
      float cloudHaze = smoothstep(0.025, 0.15, ray.y);
      color = mix(color, color * 0.85 + vec3(0.16, 0.116, 0.083) * (0.65 + warmSide), veil * cloudHaze * 0.42);

      vec2 low = cloudPlane / (ray.y + 0.13) * vec2(3.5, 4.4) + vec2(15.37, 2.51);
      float density = cloudField(low);
      float alpha = smoothstep(0.47, 0.67, density) * cloudHaze;
      vec2 sunAcross = vec2(dot(sun.xz, vec2(0.87, 0.49)), dot(sun.xz, vec2(-0.49, 0.87)));
      float sunlitEdge = smoothstep(0.015, 0.20, density - cloudField(low + sunAcross * 0.31));
      vec3 litCloud = mix(cloudShadow, cloudLight, 0.19 + sunlitEdge * 0.75);
      litCloud *= 0.81 + 0.22 * warmSide;
      litCloud += vec3(0.40, 0.19, 0.071) * warmSide * (0.22 + sunlitEdge);
      color = mix(color, mix(litCloud, color, 0.39 * horizonMist), alpha * 0.88);
      solarDiscTransmission = 1.0 - alpha * 0.94;
    }

    // The direct source is omitted from the reflection probe. A directional
    // light supplies its energy to the scene without counting the sun twice.
    float disc = smoothstep(0.999965, 0.999989, alignment) * solarDisc;
    color += vec3(9.8, 6.8, 3.75) * disc * solarDiscTransmission;
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export function createSunset() {
  const geometry = new THREE.SphereGeometry(140, 24, 16);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      sun: { value: sunDirection.clone() },
      zenith: { value: new THREE.Color("#445d6e") },
      horizon: { value: new THREE.Color("#93877b") },
      lowHorizon: { value: new THREE.Color("#4b5355") },
      cloudShadow: { value: new THREE.Color("#5b565a") },
      cloudLight: { value: new THREE.Color("#cc9d7b") },
      solarDisc: { value: 1 },
    },
    vertexShader,
    fragmentShader,
  });
  const sky = new THREE.Mesh(geometry, material);
  sky.frustumCulled = false;
  sky.renderOrder = -100;
  return sky;
}

export function createSunsetEnvironment(renderer: THREE.WebGLRenderer) {
  if (
    !renderer.extensions.has("EXT_color_buffer_float") &&
    !renderer.extensions.has("EXT_color_buffer_half_float")
  ) return null;

  const probeScene = new THREE.Scene();
  const sky = createSunset();
  sky.material.uniforms.solarDisc.value = 0;
  probeScene.add(sky);
  const generator = new THREE.PMREMGenerator(renderer);

  try {
    return generator.fromScene(probeScene, 0.015, 0.1, 146, { size: 128 });
  } finally {
    generator.dispose();
    sky.geometry.dispose();
    sky.material.dispose();
  }
}
