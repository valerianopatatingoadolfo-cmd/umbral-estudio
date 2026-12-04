import * as THREE from "three";
import { sunDirection } from "./sunset";

type CoastPoint = readonly [x: number, z: number];

function shoreDistanceMap(coastline: readonly CoastPoint[]) {
  const range = 9;
  const margin = range + 2;
  const x0 = Math.min(...coastline.map(([x]) => x)) - margin;
  const z0 = Math.min(...coastline.map(([, z]) => z)) - margin;
  const width = Math.max(...coastline.map(([x]) => x)) - x0 + margin;
  const depth = Math.max(...coastline.map(([, z]) => z)) - z0 + margin;
  const resolution = 256;
  const distances = new Uint8Array(resolution * resolution);
  const segments = coastline.map(([x, z], index) => {
    const [nextX, nextZ] = coastline[(index + 1) % coastline.length];
    const dx = nextX - x;
    const dz = nextZ - z;
    return { x, z, dx, dz, inverseLengthSquared: 1 / (dx * dx + dz * dz) };
  });

  // A single filtered texture lookup replaces the polygon edge search per pixel.
  for (let row = 0; row < resolution; row++) {
    const z = z0 + depth * (row + 0.5) / resolution;
    for (let column = 0; column < resolution; column++) {
      const x = x0 + width * (column + 0.5) / resolution;
      let closestSquared = range * range;
      for (const segment of segments) {
        const offsetX = x - segment.x;
        const offsetZ = z - segment.z;
        const along = THREE.MathUtils.clamp(
          (offsetX * segment.dx + offsetZ * segment.dz) * segment.inverseLengthSquared,
          0,
          1,
        );
        const edgeX = offsetX - along * segment.dx;
        const edgeZ = offsetZ - along * segment.dz;
        closestSquared = Math.min(closestSquared, edgeX * edgeX + edgeZ * edgeZ);
      }
      distances[row * resolution + column] = Math.round(255 * Math.sqrt(closestSquared) / range);
    }
  }

  const texture = new THREE.DataTexture(distances, resolution, resolution, THREE.RedFormat);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return { texture, bounds: new THREE.Vector4(x0, z0, 1 / width, 1 / depth), range };
}

export function createOceanMaterial(coastline: readonly CoastPoint[]) {
  const shore = shoreDistanceMap(coastline);
  const material = new THREE.ShaderMaterial({
    name: "Mar al atardecer",
    fog: true,
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      time: { value: 0 },
      coastDistance: { value: shore.texture },
      coastBounds: { value: shore.bounds },
      coastRange: { value: shore.range },
      deepWater: { value: new THREE.Color("#254457") },
      shallowWater: { value: new THREE.Color("#54918d") },
      skyZenith: { value: new THREE.Color("#536f83") },
      skyHorizon: { value: new THREE.Color("#aaa095") },
      sunColor: { value: new THREE.Color("#ffca99") },
      sunDirection: { value: sunDirection.clone() },
      foamColor: { value: new THREE.Color("#dfeddf") },
    },
    vertexShader: /* glsl */ `
      #include <fog_pars_vertex>
      varying vec3 surface;

      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        surface = world.xyz;
        vec4 mvPosition = viewMatrix * world;
        gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      #include <fog_pars_fragment>
      uniform float time;
      uniform sampler2D coastDistance;
      uniform vec4 coastBounds;
      uniform float coastRange;
      uniform vec3 deepWater;
      uniform vec3 shallowWater;
      uniform vec3 skyZenith;
      uniform vec3 skyHorizon;
      uniform vec3 sunColor;
      uniform vec3 sunDirection;
      uniform vec3 foamColor;
      varying vec3 surface;

      // Derivatives of three crossing swells and two finer ripples form the normals.
      vec3 swell(vec2 point, vec2 direction, float frequency, float amplitude, float speed) {
        float phase = dot(point, direction) * frequency - time * speed;
        return vec3(direction * (frequency * amplitude * cos(phase)), amplitude * sin(phase));
      }

      void main() {
        vec2 point = surface.xz;
        vec2 coastUV = (point - coastBounds.xy) * coastBounds.zw;
        float shore = texture2D(coastDistance, coastUV).r * coastRange;
        float shallows = 1.0 - smoothstep(0.2, 7.0, shore);
        float footprint = max(length(dFdx(point)), length(dFdy(point)));
        vec2 warped = point + vec2(sin(point.y * 0.44 + point.x * 0.17), sin(point.x * 0.55 - point.y * 0.12)) * 0.72;
        float swellDetail = 1.0 - smoothstep(0.48, 2.0, footprint);
        vec3 wave = swell(warped, vec2(0.55, -0.835), 0.64, 0.105, 0.69)
          + swell(warped, vec2(0.936, 0.352), 1.27, 0.070, 1.07)
          + swell(warped, vec2(-0.28, -0.96), 2.36, 0.034, 1.48) * (1.0 - smoothstep(0.32, 1.3, footprint));
        wave *= mix(0.12, 1.0, swellDetail);
        vec2 slope = wave.xy;
        if (footprint < 0.4) {
          vec2 ripple = swell(point, vec2(0.83, -0.558), 5.85, 0.011, 1.91).xy
            + swell(point, vec2(0.12, 0.993), 9.73, 0.0065, 2.72).xy;
          slope += ripple * (1.0 - smoothstep(0.06, 0.4, footprint));
        }
        vec3 normal = normalize(vec3(-slope.x, 1.0, -slope.y));
        vec3 view = normalize(cameraPosition - surface);
        vec3 reflected = reflect(-view, normal);

        float grazing = 1.0 - clamp(dot(normal, view), 0.0, 1.0);
        float fresnel = 0.028 + 0.972 * pow(grazing, 5.0);
        vec3 air = mix(skyHorizon, skyZenith, smoothstep(-0.035, 0.56, reflected.y));
        float sunGlare = pow(max(dot(reflected, sunDirection), 0.0), 15.0);
        air += sunColor * sunGlare * 0.32;
        vec3 water = mix(deepWater, shallowWater, shallows * 0.82);
        water *= 0.98 + wave.z * 1.55;
        vec3 color = mix(water, air, 0.20 + 0.71 * fresnel);

        vec3 halfway = normalize(view + sunDirection);
        float specular = max(dot(normal, halfway), 0.0);
        color += sunColor * (0.10 * pow(specular, 20.0) + 0.81 * pow(specular, 145.0) * swellDetail);

        if (shore < 4.35 && footprint < 1.0) {
          // Break short wash lines as they approach the rocks.
          float along = point.x * 0.53 + point.y * 0.27;
          float breakup = sin(along * 2.9 + wave.z * 6.5) * 0.31
            + sin((point.x - point.y) * 3.3) * 0.15;
          float pulse = sin(shore * 5.18 + breakup - time * 1.33);
          float wash = smoothstep(0.63, 0.96, pulse + wave.z + breakup);
          float brokenEdge = 0.42 + 0.58 * smoothstep(-0.22, 0.23, breakup);
          float coastFoam = (1.0 - smoothstep(0.12, 1.1, shore)) * brokenEdge;
          float washFoam = wash * (1.0 - smoothstep(1.3, 4.35, shore)) * 0.53;
          float foam = max(coastFoam, washFoam) * (1.0 - smoothstep(0.25, 1.0, footprint));
          color = mix(color, foamColor, foam * 0.81);
        }

        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }
    `,
  });
  material.addEventListener("dispose", () => shore.texture.dispose());
  return material;
}

export function setOceanTime(material: THREE.ShaderMaterial, seconds: number) {
  material.uniforms.time.value = seconds;
}
