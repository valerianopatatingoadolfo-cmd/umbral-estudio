import * as THREE from 'three';
import { addCoastDetail, createCoastGroundMaterials, headlandOutline } from './coast-detail';
import { createOceanMaterial } from './coastal-materials';

const TAU = Math.PI * 2;
const radians = (degrees: number) => THREE.MathUtils.degToRad(degrees);
const wings = [[radians(20), radians(159)], [radians(201), radians(340)]];
const inner = 8.05;
const outer = 12.95;
const roofY = 4.8;
const galleryPortal = (angle: number) => angle > radians(101) && angle < radians(117);
type Point = [number, number];

const polar = (radius: number, angle: number): Point => [
  Math.sin(angle) * radius,
  Math.cos(angle) * radius,
];

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  };
}

type Finish = 'formwork' | 'travertine' | 'oak';

function architecturalTexture(finish: Finish) {
  const width = 512;
  const height = 256;
  const courses = finish === 'formwork' ? 7 : finish === 'oak' ? 12 : 5;
  const values = new Uint8Array(width * height * 4);
  const random = seededRandom(56023);
  const variation = Array.from({ length: courses }, () => random() - 0.5);
  for (let row = 0; row < height; row++) {
    for (let column = 0; column < width; column++) {
      const u = column / width;
      const v = row / height;
      const bend = 0.005 * Math.sin(u * TAU * 3 + v * TAU * 2);
      const plank = v * courses;
      const index = Math.floor(plank);
      const cell = plank - index;
      const joint = finish === 'travertine' ? 0 : Math.max(0, 1 - Math.min(cell, 1 - cell) / 0.046);
      const fibers = Math.sin((v + bend) * TAU * 76) * Math.sin((u * 3 + v) * TAU)
        + 0.62 * Math.sin((v - bend * 1.8) * TAU * 53 + Math.sin(u * TAU * 5));
      const grain = random();
      const cloud = Math.sin(u * TAU * 2 + Math.cos(v * TAU * 4)) * Math.sin(v * TAU * 9);
      const holeX = ((u + index * 0.08) * 6) % 1 - 0.5;
      const holeY = cell - 0.52;
      const tieHole = finish === 'formwork' && index % 2 === 1
        ? Math.max(0, 1 - 12 * Math.hypot(holeX * 2.9, holeY))
        : 0;
      const pores = finish === 'oak' ? 0 : Math.max(0, grain - 0.96) * 270;
      const tone = 223 + (finish === 'oak' ? 19 : 10) * fibers + 12 * variation[index] + cloud * 7
        + (grain - 0.5) * 9 - 37 * joint - 67 * tieHole - pores;
      const depth = 130 + fibers * (finish === 'travertine' ? 3 : 5) + 12 * cloud - 68 * joint - 76 * tieHole - pores;
      const offset = (row * width + column) * 4;
      values[offset] = THREE.MathUtils.clamp(tone, 0, 255);
      values[offset + 1] = THREE.MathUtils.clamp(depth, 0, 255);
      values[offset + 2] = 0;
      values[offset + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(values, width, height);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function texturedFinish(
  material: THREE.MeshStandardMaterial,
  texture: THREE.Texture,
  tile: THREE.Vector2,
  relief: number,
) {
  // Three texture projections keep board joints level across curved faces,
  // instanced joinery and soffits, independently of generated mesh UVs.
  material.onBeforeCompile = (shader) => {
    shader.uniforms.architectureFinish = { value: texture };
    shader.uniforms.architectureTile = { value: tile };
    shader.uniforms.architectureRelief = { value: relief };
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 architecturePoint;')
      .replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vec4 localFinishPoint = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          localFinishPoint = instanceMatrix * localFinishPoint;
        #endif
        architecturePoint = (modelMatrix * localFinishPoint).xyz;
      `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `
        #include <common>
        varying vec3 architecturePoint;
        uniform sampler2D architectureFinish;
        uniform vec2 architectureTile;
        uniform float architectureRelief;
      `)
      .replace('#include <map_fragment>', `
        #include <map_fragment>
        vec3 finishNormal = abs(normalize(cross(dFdx(architecturePoint), dFdy(architecturePoint))));
        vec3 finishWeight = pow(finishNormal, vec3(6.0));
        finishWeight /= max(dot(finishWeight, vec3(1.0)), 0.001);
        vec2 finishSample =
          texture2D(architectureFinish, architecturePoint.zy / architectureTile).rg * finishWeight.x +
          texture2D(architectureFinish, architecturePoint.xz / architectureTile).rg * finishWeight.y +
          texture2D(architectureFinish, architecturePoint.xy / architectureTile).rg * finishWeight.z;
        diffuseColor.rgb *= finishSample.r * 1.17;
      `)
      .replace('#include <normal_fragment_maps>', `
        #include <normal_fragment_maps>
        vec3 finishDx = dFdx(-vViewPosition);
        vec3 finishDy = dFdy(-vViewPosition);
        vec3 finishCrossX = cross(finishDy, normal);
        vec3 finishCrossY = cross(normal, finishDx);
        float finishDet = dot(finishDx, finishCrossX);
        vec3 finishGradient = sign(finishDet) * (dFdx(finishSample.g) * finishCrossX + dFdy(finishSample.g) * finishCrossY);
        normal = normalize(max(abs(finishDet), 1e-8) * normal - architectureRelief * finishGradient);
      `);
  };
  return material;
}

function namedGroup(root: THREE.Group, name: string) {
  const group = new THREE.Group();
  group.name = name;
  root.add(group);
  return group;
}

function mesh(
  group: THREE.Group,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  x = 0, y = 0, z = 0,
) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  object.receiveShadow = true;
  object.castShadow = !material.transparent;
  group.add(object);
  return object;
}

function extruded(
  group: THREE.Group,
  outline: Point[],
  y: number,
  thickness: number,
  material: THREE.Material,
  hole?: Point[],
) {
  const shape = new THREE.Shape(outline.map(([x, z]) => new THREE.Vector2(x, -z)));
  if (hole) shape.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, -z))));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 1,
  });
  const object = mesh(group, geometry, material, 0, y, 0);
  object.rotation.x = -Math.PI / 2;
  return object;
}

function band(
  group: THREE.Group,
  inside: number,
  outside: number,
  start: number,
  end: number,
  y: number,
  height: number,
  material: THREE.Material,
) {
  const slices = Math.max(3, Math.ceil((end - start) * 22));
  const points = (radius: number) => Array.from({ length: slices + 1 }, (_, i) =>
    polar(radius, start + (end - start) * i / slices),
  );
  if (inside === 0) return extruded(group, [...points(outside), [0, 0]], y, height, material);
  if (end - start >= TAU - 0.00001) {
    return extruded(group, points(outside).slice(0, -1), y, height, material, points(inside).slice(0, -1).reverse());
  }
  return extruded(group, [...points(outside), ...points(inside).reverse()], y, height, material);
}

export function buildObservatory() {
  const root = new THREE.Group();
  root.name = 'Observatorio de Mareas';
  const site = namedGroup(root, 'Promontorio y costa');
  const foundations = namedGroup(root, 'Plinto y patio');
  const frame = namedGroup(root, 'Estructura');
  const envelope = namedGroup(root, 'Envolvente');
  const roof = namedGroup(root, 'Cubierta');
  const details = namedGroup(root, 'Mobiliario y paseo');

  const boards = architecturalTexture('formwork');
  const travertine = architecturalTexture('travertine');
  const oak = architecturalTexture('oak');
  const boardTile = new THREE.Vector2(5.8, 1.69);
  const stoneTile = new THREE.Vector2(5.1, 3.6);
  const concrete = texturedFinish(new THREE.MeshStandardMaterial({
    color: '#d7b99b', roughness: 0.77, envMapIntensity: 0.41,
  }), boards, boardTile, 0.016);
  const clay = texturedFinish(new THREE.MeshStandardMaterial({
    color: '#b18c72', roughness: 0.85, envMapIntensity: 0.38,
  }), boards, boardTile, 0.021);
  const floor = texturedFinish(new THREE.MeshPhysicalMaterial({
    color: '#c3ad92', roughness: 0.59, clearcoat: 0.12, clearcoatRoughness: 0.51, envMapIntensity: 0.52,
  }), travertine, stoneTile, 0.005);
  const polishedStone = texturedFinish(new THREE.MeshPhysicalMaterial({
    color: '#bb9d7e', roughness: 0.39, clearcoat: 0.27, clearcoatRoughness: 0.33, envMapIntensity: 0.79,
  }), travertine, stoneTile, 0.003);
  const edge = new THREE.MeshStandardMaterial({ color: '#655645', roughness: 0.72 });
  const steel = new THREE.MeshStandardMaterial({ color: '#564337', metalness: 0.85, roughness: 0.28, envMapIntensity: 1.22 });
  const gasket = new THREE.MeshStandardMaterial({ color: '#25221e', roughness: 0.9 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#c0c6bd',
    metalness: 0.05,
    roughness: 0.13,
    clearcoat: 0.86,
    clearcoatRoughness: 0.10,
    envMapIntensity: 1.45,
    ior: 1.48,
    transparent: true,
    opacity: 0.18,
    side: THREE.FrontSide,
    depthWrite: false,
  });
  glass.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
      float reflectAngle = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
      diffuseColor.a *= 1.0 + 2.6 * pow(1.0 - reflectAngle, 2.4);
      #include <opaque_fragment>
    `);
  };
  const wood = texturedFinish(new THREE.MeshStandardMaterial({
    color: '#745240', roughness: 0.59, envMapIntensity: 0.55,
  }), oak, new THREE.Vector2(4.2, 1.1), 0.009);
  const { rock, dirt, ground } = createCoastGroundMaterials();
  const basinWater = new THREE.MeshPhysicalMaterial({ color: '#53625d', roughness: 0.14, clearcoat: 0.82, envMapIntensity: 1.34 });
  const interiorLight = new THREE.MeshStandardMaterial({ color: '#f7d5a2', emissive: '#e6a255', emissiveIntensity: 1.48 });
  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const placements = new Map<THREE.Group, Map<THREE.Material, THREE.Matrix4[]>>();
  const blockTransform = new THREE.Object3D();
  const block = (
    group: THREE.Group, material: THREE.Material,
    x: number, y: number, z: number,
    width: number, height: number, depth: number, rotation = 0,
  ) => {
    let materials = placements.get(group);
    if (!materials) {
      materials = new Map();
      placements.set(group, materials);
    }
    let matrices = materials.get(material);
    if (!matrices) {
      matrices = [];
      materials.set(material, matrices);
    }
    blockTransform.position.set(x, y, z);
    blockTransform.scale.set(width, height, depth);
    blockTransform.rotation.y = rotation;
    blockTransform.updateMatrix();
    matrices.push(blockTransform.matrix.clone());
  };
  const chord = (group: THREE.Group, a: Point, b: Point, y: number, height: number, depth: number, material: THREE.Material) => {
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    block(group, material, (a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2,
      Math.hypot(dx, dz), height, depth, -Math.atan2(dz, dx));
  };

  // Sandstone headland and strata below the public ground plane.
  extruded(site, headlandOutline, -2.6, 1.8, rock);
  extruded(site, headlandOutline.map(([x, z]) => [x * 0.96, z * 0.93 + 0.15]), -0.81, 0.55, dirt);
  extruded(site, headlandOutline.map(([x, z]) => [x * 0.92, z * 0.88 - 0.16]), -0.28, 0.19, ground);

  const oceanMaterial = createOceanMaterial(headlandOutline);
  const sea = mesh(site, new THREE.PlaneGeometry(470, 420), oceanMaterial, 0, -2.07, 80);
  sea.rotation.x = -Math.PI / 2;
  sea.castShadow = false;
  addCoastDetail(site);

  // Courtyard and axial access remain open through both gaps in the ring.
  band(foundations, 0, 7.95, 0, TAU, -0.17, 0.20, floor);
  block(foundations, floor, 0, -0.14, -20, 5.9, 0.32, 27);
  block(foundations, floor, 0, -0.16, 11.6, 7.0, 0.34, 10.5);
  for (let i = 0; i < 4; i++) {
    block(foundations, concrete, 0, -0.49 - i * 0.19, 15.8 + i * 0.45, 8.15 + i * 0.65, 0.45, 2.35);
  }
  band(foundations, 1.68, 2.02, 0, TAU, -0.07, 0.31, concrete);
  band(foundations, 0, 1.68, 0, TAU, 0.06, 0.02, basinWater);
  band(details, 1.67, 1.715, 0, TAU, 0.228, 0.023, steel);
  band(details, 1.715, 1.95, 0, TAU, 0.239, 0.014, polishedStone);
  for (const radius of [2.22, 3.65, 5.07, 6.49]) {
    band(details, radius, radius + 0.017, 0, TAU, 0.031, 0.002, edge);
  }

  for (const [start, end] of wings) {
    band(foundations, 7.66, 13.38, start - 0.018, end + 0.018, -0.52, 0.54, concrete);
    band(foundations, inner, outer, start, end, 0.021, 0.045, polishedStone);
    band(foundations, outer + 0.16, outer + 0.18, start, end, -0.11, 0.12, gasket);
    band(frame, inner - 0.06, inner + 0.35, start, end, 4.46, 0.36, concrete);
    band(frame, outer - 0.50, outer, start, end, 4.44, 0.37, concrete);

    const wallStart = start < Math.PI ? radians(118) : start + 0.25;
    const wallEnd = start < Math.PI ? end - 0.13 : start + 0.9;
    band(envelope, inner + 0.04, inner + 0.38, wallStart, wallEnd, 0.064, 4.27, concrete);
    band(envelope, inner + 0.33, inner + 0.445, wallStart, wallEnd, 4.316, 0.026, gasket);
    band(envelope, inner + 0.385, inner + 0.423, wallStart + 0.02, wallEnd - 0.02, 4.343, 0.018, interiorLight);
    band(envelope, inner + 0.37, inner + 0.41, wallStart, wallEnd, 0.068, 0.08, gasket);

    const bays = 28;
    for (let i = 0; i <= bays; i++) {
      const a = start + (end - start) * i / bays;
      const structuralBay = i % 7 === 0;
      const [x, z] = polar(outer - 0.25, a);
      block(frame, structuralBay ? concrete : steel, x, roofY / 2, z,
        structuralBay ? 0.25 : 0.074, roofY, structuralBay ? 0.56 : 0.17, a);
      if (!structuralBay) {
        const [cx, cz] = polar(outer - 0.344, a);
        block(envelope, gasket, cx, 2.34, cz, 0.024, 4.46, 0.027, a);
      }
      const [ix, iz] = polar(inner + 0.23, a);
      if (!galleryPortal(a) && (a < wallStart || a > wallEnd)) {
        block(frame, structuralBay ? concrete : steel, ix, 2.29, iz,
          structuralBay ? 0.21 : 0.065, 4.53, 0.18, a);
      }

      const [rx, rz] = polar(13.47, a);
      block(roof, steel, rx, roofY + 0.89, rz, 0.021, 0.63, 0.032, a);
      const [rrx, rrz] = polar(7.66, a);
      block(roof, steel, rrx, roofY + 0.875, rrz, 0.021, 0.62, 0.029, a);

      if (i === bays) continue;
      const b = start + (end - start) * (i + 1) / bays;
      const mid = (a + b) / 2;
      for (const r of [inner + 0.33, outer - 0.30]) {
        const gap = r < 9 && (galleryPortal(mid) || (mid >= wallStart && mid <= wallEnd));
        const p = polar(r, a);
        const q = polar(r, b);
        if (!gap) {
          chord(envelope, p, q, 2.31, 4.27, 0.016, glass);
          chord(envelope, p, q, 0.118, 0.09, 0.113, steel);
          chord(envelope, p, q, 0.168, 0.018, 0.055, gasket);
        }
        chord(envelope, p, q, 4.45, 0.10, 0.111, steel);
      }

      if (i % 2 === 1) {
        const [lx, lz] = polar(10.25, mid);
        block(details, gasket, lx, 4.795, lz, 0.12, 0.026, 0.12, mid);
        block(details, interiorLight, lx, 4.78, lz, 0.071, 0.012, 0.071, mid);
        chord(details, polar(inner + 0.42, mid), polar(outer - 0.35, mid), 0.067, 0.003, 0.016, edge);
      }

      if (i % 6 === 2) {
        const wallBench = mid >= wallStart && mid <= wallEnd;
        const radius = wallBench ? inner + 0.77 : outer - 1.06;
        const [bx, bz] = polar(radius, mid);
        block(details, wallBench ? concrete : wood, bx, 0.495, bz, 1.72, 0.17, 0.55, mid);
        for (const direction of [-1, 1]) {
          const [sx, sz] = polar(radius, mid + direction * 0.59 / radius);
          block(details, wallBench ? concrete : steel, sx, 0.236, sz, 0.23, 0.346, 0.45, mid);
        }
      }
    }

    for (const a of [start, end]) {
      const orientation = a + Math.PI / 2;
      const [x, z] = polar(10.5, a);
      block(envelope, concrete, x, 4.22, z, 5.06, 1.11, 0.44, orientation);
      block(envelope, gasket, x, 3.67, z, 4.07, 0.028, 0.405, orientation);
      for (const r of [8.64, 12.34]) {
        const [px, pz] = polar(r, a);
        block(envelope, clay, px, 1.89, pz, 0.83, 3.79, 0.42, orientation);
      }
    }

    band(roof, 7.51, 13.64, start - 0.017, end + 0.017, roofY, 0.37, concrete);
    band(roof, 7.64, 13.53, start, end, roofY + 0.365, 0.06, floor);
    band(roof, 13.36, 13.59, start - 0.016, end + 0.016, roofY + 0.40, 0.215, concrete);
    band(roof, 7.55, 7.71, start - 0.016, end + 0.016, roofY + 0.40, 0.2, concrete);
    band(roof, 13.45, 13.49, start, end, roofY + 1.196, 0.044, steel);
    band(roof, 7.646, 7.687, start, end, roofY + 1.174, 0.046, steel);
    band(roof, 13.46, 13.477, start, end, roofY + 0.91, 0.012, steel);
    band(roof, 7.657, 7.671, start, end, roofY + 0.89, 0.012, steel);
    band(roof, 13.621, 13.643, start - 0.012, end + 0.012, roofY + 0.038, 0.017, gasket);
    band(roof, 8.0, 9.35, start + 0.09, end - 0.09, roofY + 0.41, 0.11, ground);
    band(details, 12.19, 12.215, start + 0.19, end - 0.19, roofY + 0.427, 0.006, edge);
    band(details, 12.56, 12.585, start + 0.19, end - 0.19, roofY + 0.427, 0.006, edge);

    const deckSide = (start + end) / 2;
    band(details, 9.45, 12.92, deckSide - 0.23, deckSide + 0.24, roofY + 0.424, 0.017, wood);
    for (let i = 0; i < 13; i++) {
      const a = deckSide - 0.21 + i * 0.035;
      chord(details, polar(9.48, a), polar(12.90, a), roofY + 0.446, 0.009, 0.017, edge);
    }
    for (const a of [start + 0.17, end - 0.2]) {
      const [x, z] = polar(11.0, a);
      block(details, wood, x, 5.64, z, 2.15, 0.11, 0.52, a);
      block(details, concrete, x, 5.43, z, 1.55, 0.44, 0.44, a);
    }

    // Panelling reveals keep the curved roof edge legible in grazing sunlight.
    for (let i = 1; i < 12; i++) {
      const a = start + (end - start) * i / 12;
      const [x, z] = polar(13.647, a);
      block(roof, edge, x, roofY + 0.178, z, 0.018, 0.35, 0.015, a);
    }
  }

  // Radial seams in the forecourt and courtyard identify the principal sight line.
  for (let i = -3; i <= 3; i++) {
    block(details, edge, i * 0.89, 0.012, 12.65, 0.018, 0.005, 8.2);
  }
  for (let i = 0; i < 20; i++) {
    const a = i / 20 * TAU;
    if (Math.abs(Math.sin(a)) < 0.38) continue;
    chord(details, polar(2.12, a), polar(7.84, a), 0.032, 0.008, 0.018, edge);
  }

  placements.forEach((materials, group) => {
    materials.forEach((matrices, material) => {
      const instances = new THREE.InstancedMesh(unitBox, material, matrices.length);
      matrices.forEach((matrix, index) => instances.setMatrixAt(index, matrix));
      instances.castShadow = !material.transparent;
      instances.receiveShadow = true;
      group.add(instances);
    });
  });

  function dispose() {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      geometries.add(object.geometry);
      const set = Array.isArray(object.material) ? object.material : [object.material];
      set.forEach((material) => materials.add(material));
      if (object instanceof THREE.InstancedMesh) object.dispose();
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    boards.dispose();
    travertine.dispose();
    oak.dispose();
  }

  return { root, site, foundations, frame, envelope, roof, details, oceanMaterial, dispose };
}

export type Observatory = ReturnType<typeof buildObservatory>;
