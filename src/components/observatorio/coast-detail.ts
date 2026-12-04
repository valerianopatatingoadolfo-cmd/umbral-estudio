import * as THREE from 'three';

type CoastPoint = [number, number];

export const headlandOutline: CoastPoint[] = [
  [-55, -58], [51, -60], [45, -24], [35, -11], [29, 0], [25, 9], [20, 15],
  [12, 20], [3, 20.8], [-7, 20.2], [-16, 16.5], [-25, 15], [-33, 9], [-41, -3],
];

const terrainOutline = headlandOutline.map(([x, z]): CoastPoint => [x * 0.92, z * 0.88 - 0.16]);
const terrainHeight = -0.09;
const seaLevel = -2.07;
const twoPi = Math.PI * 2;

function seededRandom(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function insideTerrain(x: number, z: number) {
  let inside = false;
  for (let i = 0, prev = terrainOutline.length - 1; i < terrainOutline.length; prev = i++) {
    const [ax, az] = terrainOutline[prev];
    const [bx, bz] = terrainOutline[i];
    if ((az > z) !== (bz > z) && x < ax + (bx - ax) * (z - az) / (bz - az)) inside = !inside;
  }
  return inside;
}

function openGround(x: number, z: number) {
  return x * x + z * z > 14.1 ** 2 && Math.abs(x) > 4.9 && insideTerrain(x, z);
}

function sedimentTexture() {
  const size = 256;
  const rgba = new Uint8Array(size * size * 4);
  const random = seededRandom(28935);
  const cells = new Float32Array(64 * 64).map(random);
  const noise = (x: number, y: number, count: number) => {
    const step = 64 / count;
    const cx = Math.floor(x);
    const cy = Math.floor(y);
    const fractX = x - cx;
    const fractY = y - cy;
    const sx = fractX * fractX * (3 - 2 * fractX);
    const sy = fractY * fractY * (3 - 2 * fractY);
    const sample = (ix: number, iy: number) => cells[(iy % count) * step * 64 + ix % count * step];
    const top = THREE.MathUtils.lerp(sample(cx, cy), sample(cx + 1, cy), sx);
    const bottom = THREE.MathUtils.lerp(sample(cx, cy + 1), sample(cx + 1, cy + 1), sx);
    return THREE.MathUtils.lerp(top, bottom, sy);
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const base = noise(u * 4, v * 4, 4);
      const texture = noise(u * 16, v * 16, 16);
      const chips = noise(u * 64, v * 64, 64);
      const seam = Math.sin(twoPi * (u * 3 + v * 9) + texture * 3.6);
      const crevice = Math.max(0, seam - 0.85) * 105;
      const brightness = 152 + 64 * base + 44 * texture + 31 * chips + 25 * random() - crevice;
      const i = (y * size + x) * 4;
      rgba[i] = Math.min(255, brightness);
      rgba[i + 1] = Math.min(255, brightness - 10 - 13 * texture);
      rgba[i + 2] = Math.min(255, brightness - 24 - 16 * base);
      rgba[i + 3] = 255;
    }
  }

  const texture = new THREE.DataTexture(rgba, size, size);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function createCoastGroundMaterials() {
  const grain = sedimentTexture();
  grain.repeat.set(0.49, 0.49);
  const ground = new THREE.MeshStandardMaterial({
    color: '#b09a7c', map: grain, bumpMap: grain, bumpScale: 0.2, roughness: 0.96,
  });
  ground.addEventListener('dispose', () => grain.dispose());
  return {
    rock: new THREE.MeshStandardMaterial({
      color: '#6b6256', map: grain, bumpMap: grain, bumpScale: 0.32, roughness: 0.97,
    }),
    dirt: new THREE.MeshStandardMaterial({
      color: '#96816a', map: grain, bumpMap: grain, bumpScale: 0.29, roughness: 0.99,
    }),
    ground,
  };
}

function fracturedStone(seed: number) {
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  const positions = geometry.getAttribute('position');
  const colors = new Float32Array(positions.count * 3);
  const rng = seededRandom(seed);
  const offset = rng() * twoPi;

  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i);
    const y = positions.getY(i);
    const z = positions.getZ(i);
    const fault = Math.sin(x * 7.8 + y * 2.7 + z * 4.9 + offset);
    const chips = Math.cos(x * 9.8 - y * 4.5 + z * 10.9);
    const strata = 0.82 + 0.18 * fault + 0.08 * chips;
    const shearedY = THREE.MathUtils.clamp((y + z * 0.13 + x * 0.15) * 0.95, -0.74, 0.71);
    positions.setXYZ(i, x * strata, shearedY + fault * 0.06, z * (0.92 + chips * 0.17));
    const bedding = 0.72 + 0.12 * Math.cos((shearedY + 0.18 * x + 0.11 * z) * 31 + fault) + 0.13 * chips;
    colors[3 * i] = bedding;
    colors[3 * i + 1] = bedding * 0.94;
    colors[3 * i + 2] = bedding * 0.86;
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function sedgeTuft(seed: number) {
  const random = seededRandom(seed);
  const positions: number[] = [];
  const colors: number[] = [];
  for (let i = 0; i < 17; i++) {
    const bearing = random() * twoPi;
    const radius = random() * 0.25;
    const height = 0.21 + random() * 0.36;
    const spread = 0.08 + random() * 0.32;
    const width = 0.013 + random() * 0.034;
    const x = Math.cos(bearing);
    const z = Math.sin(bearing);

    const blade = (progress: number, side: number) => {
      const arch = radius + spread * progress ** 1.45;
      const across = side * width * (1 - 0.82 * progress);
      return [x * arch + z * across, height * Math.sin(progress * 1.95), z * arch - x * across];
    };
    const triangle = (a: [number, number], b: [number, number], c: [number, number]) => {
      for (const [part, side] of [a, b, c]) {
        positions.push(...blade(part, side));
        const brightness = 0.41 + part * 0.53 + radius * 0.13;
        colors.push(brightness, brightness * (0.96 - part * 0.11), brightness * (0.76 - part * 0.21));
      }
    };

    triangle([0, -1], [0, 1], [0.54, 1]);
    triangle([0, -1], [0.54, 1], [0.54, -1]);
    triangle([0.54, -1], [0.54, 1], [1, 0]);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

export function addCoastDetail(site: THREE.Group) {
  const random = seededRandom(80291);
  const matrix = new THREE.Object3D();
  const tint = new THREE.Color();
  const coastObjects = new THREE.Group();
  coastObjects.name = 'Estratos, guijarros y vegetación de la costa';
  site.add(coastObjects);

  const stoneSurface = sedimentTexture();
  const stoneMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true, map: stoneSurface, bumpMap: stoneSurface, bumpScale: 0.18, roughness: 0.94,
  });
  stoneMaterial.addEventListener('dispose', () => stoneSurface.dispose());
  const plantMaterial = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.9, side: THREE.DoubleSide,
  });
  const stoneColors = ['#6b6253', '#8e7d69', '#9b8167', '#81705c', '#5b5a4b', '#756b56', '#a28d72'];
  const plantColors = ['#b8a369', '#97804e', '#88834e', '#a9956e', '#7d774b', '#b39b6d'];

  function batch(name: string, geometry: THREE.BufferGeometry, material: THREE.Material, capacity: number, castsShadow: boolean) {
    const mesh = new THREE.InstancedMesh(geometry, material, capacity);
    mesh.name = name;
    mesh.count = 0;
    mesh.castShadow = castsShadow;
    mesh.receiveShadow = true;
    coastObjects.add(mesh);
    return mesh;
  }

  function insert(mesh: THREE.InstancedMesh, color: string) {
    matrix.updateMatrix();
    mesh.setMatrixAt(mesh.count, matrix.matrix);
    mesh.setColorAt(mesh.count++, tint.set(color).multiplyScalar(0.77 + random() * 0.39));
  }

  const formations = [batch('Estratos erosionados', fracturedStone(904), stoneMaterial, 190, true),
    batch('Fragmentos de arenisca', fracturedStone(115), stoneMaterial, 190, true)];
  const pebbles = batch('Piedra suelta', fracturedStone(162), stoneMaterial, 590, false);
  const brush = batch('Hierba seca y juncos', sedgeTuft(164), plantMaterial, 640, false);
  const choose = (palette: string[]) => palette[Math.floor(random() * palette.length)];

  // The broad shore layers break into lower shelves as they approach the water.
  for (let i = 2; i < headlandOutline.length - 1; i++) {
    const [ax, az] = headlandOutline[i];
    const [bx, bz] = headlandOutline[i + 1];
    const length = Math.hypot(bx - ax, bz - az);
    const dx = (bx - ax) / length;
    const dz = (bz - az) / length;
    const pieces = Math.ceil(length * 1.28);
    for (let piece = 0; piece < pieces; piece++) {
      const distance = (piece + random()) / pieces * length;
      const bank = random();
      const offset = -2.75 + bank * 5.6;
      const size = 0.48 + random() ** 1.35 * 1.63;
      matrix.position.set(ax + distance * dx + offset * dz, seaLevel - 0.07 + (1 - bank) * 1.75, az + distance * dz - offset * dx);
      matrix.rotation.set(-0.09 + random() * 0.29, Math.atan2(-dz, dx) + (random() - 0.5) * 0.8, (random() - 0.5) * 0.4);
      matrix.scale.set(size * (1.18 + random() * 1.25), size * (0.34 + random() * 0.46), size * (0.65 + random() * 0.56));
      insert(formations[(piece + i) % 2], choose(stoneColors));
    }
  }

  // Cluster the outcrops so broad bare rock alternates with broken soil and vegetation.
  for (let cluster = 0; cluster < 76; cluster++) {
    const angle = random() * twoPi;
    const reach = 14.8 + 16.5 * random() ** 0.79;
    const x = Math.sin(angle) * reach;
    const z = Math.cos(angle) * reach;
    if (!openGround(x, z)) continue;
    const vein = -0.26 + 0.51 * random();
    const count = 3 + Math.floor(random() * 4);
    for (let fragment = 0; fragment < count; fragment++) {
      const along = (fragment - (count - 1) / 2) * (0.39 + random() * 0.39);
      const across = (random() - 0.5) * 1.48;
      const px = x + along * Math.cos(vein) + across * Math.sin(vein);
      const pz = z - along * Math.sin(vein) + across * Math.cos(vein);
      const mesh = formations[(fragment + cluster) % 2];
      if (!openGround(px, pz) || mesh.count >= 190) continue;
      const size = 0.48 + random() ** 1.48 * 1.18;
      matrix.position.set(px, terrainHeight + size * (0.11 + random() * 0.13), pz);
      matrix.rotation.set((random() - 0.5) * 0.29, vein + (random() - 0.5) * 0.51, (random() - 0.5) * 0.26);
      matrix.scale.set(size * 1.43, size * (0.4 + random() * 0.38), size * (0.68 + random() * 0.44));
      insert(mesh, choose(stoneColors));
    }
  }

  for (let attempt = 0; attempt < 2800 && (pebbles.count < 590 || brush.count < 640); attempt++) {
    const angle = random() * twoPi;
    const reach = 14.2 + random() ** 1.23 * 34;
    const x = Math.sin(angle) * reach;
    const z = Math.cos(angle) * reach;
    if (!openGround(x, z)) continue;
    const patches = Math.sin(x * 0.69 + z * 0.28) + Math.cos(z * 0.84 - x * 0.23);
    const planted = patches > -0.23 && random() > 0.25;
    const target = planted ? brush : pebbles;
    if (target.count >= (planted ? 640 : 590)) continue;
    const size = planted ? 0.45 + random() ** 1.5 * 0.92 : 0.12 + random() ** 2.2 * 0.48;
    matrix.position.set(x, terrainHeight + (planted ? -0.014 : size * 0.14), z);
    matrix.rotation.set((random() - 0.5) * 0.3, random() * twoPi, (random() - 0.5) * 0.28);
    matrix.scale.set(size * 1.14, size * (planted ? 0.82 : 0.56), size * (0.63 + random() * 0.52));
    insert(target, choose(planted ? plantColors : stoneColors));
  }

  for (const instance of [...formations, pebbles, brush]) instance.computeBoundingSphere();
}
