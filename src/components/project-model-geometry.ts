import type { ModelPart } from '../lib/projects';

export type Vector = [number, number, number];

export interface ModelView {
  yaw: number;
  tilt: number;
  zoom: number;
}

export const originalView: ModelView = { yaw: 0.72, tilt: 0.5, zoom: 1 };

export function prepareModel(parts: ModelPart[]) {
  const layers = [...new Set(parts.map(({ layer }) => layer))].sort((a, b) => a - b);
  const bounds = ([0, 1, 2] as const).map((axis) => {
    const low = Math.min(...parts.map(({ position, size }) => position[axis] - size[axis] / 2));
    const high = Math.max(...parts.map(({ position, size }) => position[axis] + size[axis] / 2));
    return { center: (low + high) / 2, span: high - low };
  });
  const scale = Math.max(...bounds.map(({ span }) => span), 1);
  const gap = 0.65 / Math.max(layers.length - 1, 1);

  return {
    parts: parts.map((part) => ({
      ...part,
      position: bounds.map(({ center }, axis) => (part.position[axis] - center) / scale) as Vector,
      size: part.size.map((value) => value / scale) as Vector,
      stage: layers.indexOf(part.layer) + 1,
    })),
    stages: layers.length,
    gap,
  };
}

export type ModelGeometry = ReturnType<typeof prepareModel>;

export function layerOffset(stage: number, geometry: ModelGeometry, spread: number) {
  return (stage - 1 - (geometry.stages - 1) / 2) * geometry.gap * spread;
}

export function viewAxes({ yaw, tilt }: ModelView) {
  return {
    right: [Math.cos(yaw), 0, -Math.sin(yaw)] as Vector,
    up: [-Math.sin(yaw) * Math.sin(tilt), Math.cos(tilt), -Math.cos(yaw) * Math.sin(tilt)] as Vector,
    depth: [Math.sin(yaw) * Math.cos(tilt), Math.sin(tilt), Math.cos(yaw) * Math.cos(tilt)] as Vector,
  };
}

export function dot(a: Vector, b: Vector) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
