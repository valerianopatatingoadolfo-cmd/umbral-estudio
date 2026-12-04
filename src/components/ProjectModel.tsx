'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import type { ComponentProps, ComponentType, PointerEvent } from 'react';
import type { Project } from '../lib/projects';
import type ProjectModelScene from './ProjectModelScene';
import {
  dot,
  layerOffset,
  originalView,
  prepareModel,
  viewAxes,
  type ModelGeometry,
  type ModelView,
  type Vector,
} from './project-model-geometry';
import styles from './ProjectModel.module.css';

const CORNERS: Vector[] = [
  [-1, -1, -1],
  [1, -1, -1],
  [1, 1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
  [1, -1, 1],
  [1, 1, 1],
  [-1, 1, 1],
];

const FACES: { corners: number[]; normal: Vector; shade: number }[] = [
  { corners: [0, 1, 2, 3], normal: [0, 0, -1], shade: 0.27 },
  { corners: [4, 5, 6, 7], normal: [0, 0, 1], shade: 0.27 },
  { corners: [0, 4, 7, 3], normal: [-1, 0, 0], shade: 0.14 },
  { corners: [1, 5, 6, 2], normal: [1, 0, 0], shade: 0.14 },
  { corners: [3, 2, 6, 7], normal: [0, 1, 0], shade: 0 },
  { corners: [0, 1, 5, 4], normal: [0, -1, 0], shade: 0.32 },
];

interface DiagramProps {
  geometry: ModelGeometry;
  view: ModelView;
  stage: number;
  exploded: boolean;
}

function AxonometricDiagram({ geometry, view, stage, exploded }: DiagramProps) {
  const axes = viewAxes(view);
  const projection = 148 * view.zoom;
  const visibleFaces = FACES.filter(({ normal }) => dot(normal, axes.depth) > 0);
  const faces = geometry.parts.flatMap((part, index) => {
    if (part.stage > stage) return [];
    const lift = layerOffset(part.stage, geometry, exploded ? 1 : 0);
    const corners = CORNERS.map(([x, y, z]): Vector => [
      part.position[0] + x * part.size[0] / 2,
      part.position[1] + y * part.size[1] / 2 + lift,
      part.position[2] + z * part.size[2] / 2,
    ]);

    return visibleFaces.map(({ corners: indices, shade }, side) => {
      const points = indices.map((vertex) => corners[vertex]);
      return {
        id: `${index}-${side}`,
        shade,
        color: part.color,
        depth: points.reduce((sum, vertex) => sum + dot(vertex, axes.depth), 0) / points.length,
        polygon: points.map((vertex) => [
          180 + dot(vertex, axes.right) * projection,
          135 - dot(vertex, axes.up) * projection,
        ].map((value) => value.toFixed(2)).join(',')).join(' '),
      };
    });
  }).sort((a, b) => a.depth - b.depth);

  return (
    <svg className={styles.diagram} viewBox="0 0 360 270" aria-hidden="true" focusable="false">
      {faces.map(({ id, polygon, color, shade }) => (
        <g key={id} className={styles.face}>
          <polygon points={polygon} fill={color} stroke="#222520" strokeWidth="0.6" />
          <polygon points={polygon} fill="#10130e" opacity={shade} />
        </g>
      ))}
    </svg>
  );
}

type ViewerPhase = 'idle' | 'loading' | 'ready' | 'fallback';
type Scene = ComponentType<ComponentProps<typeof ProjectModelScene>>;

export default function ProjectModel({ project }: { project: Project }) {
  const geometry = useMemo(() => prepareModel(project.modelParts), [project.modelParts]);
  const id = useId();
  const [view, setView] = useState(originalView);
  const [stage, setStage] = useState(geometry.stages);
  const [playing, setPlaying] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [phase, setPhase] = useState<ViewerPhase>('idle');
  const [SceneComponent, setSceneComponent] = useState<Scene | null>(null);
  const [dragging, setDragging] = useState(false);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);

  const ready = useCallback(() => setPhase('ready'), []);
  const unavailable = useCallback(() => {
    setPhase('fallback');
    setSceneComponent(null);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setStage(stage + 1);
      if (stage + 1 >= geometry.stages) setPlaying(false);
    }, 680);
    return () => window.clearTimeout(timer);
  }, [playing, stage, geometry.stages]);

  async function activate() {
    if (phase === 'loading' || phase === 'ready') return;
    setPhase('loading');
    try {
      const { default: implementation } = await import('./ProjectModelScene');
      setSceneComponent(() => implementation);
    } catch {
      unavailable();
    }
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    const previous = pointer.current;
    if (!previous || previous.id !== event.pointerId) return;
    const deltaX = event.clientX - previous.x;
    const deltaY = event.clientY - previous.y;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    setView((current) => ({
      ...current,
      yaw: current.yaw - deltaX * 0.013,
      tilt: Math.max(0.12, Math.min(1.35, current.tilt + deltaY * 0.009)),
    }));
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    setDragging(false);
  }

  function rotate(radians: number) {
    setView((current) => ({ ...current, yaw: current.yaw + radians }));
  }

  function zoom(factor: number) {
    setView((current) => ({
      ...current,
      zoom: Math.max(0.7, Math.min(2.6, current.zoom * factor)),
    }));
  }

  const statusText = {
    idle: 'El esquema se puede girar antes de activar el visor 3D.',
    loading: 'Cargando el visor 3D…',
    ready: 'Visor 3D activo.',
    fallback: 'El visor 3D no está disponible en este navegador. Puedes seguir explorando el esquema.',
  }[phase];

  const stageText = stage === 0 ? 'Sin capas' : `Etapa ${stage} de ${geometry.stages}`;

  if (!geometry.stages) return <p>La maqueta conceptual aún no está disponible.</p>;

  return (
    <div className={styles.model} role="group" aria-label={`Maqueta conceptual de ${project.title}`}>
      <div className={styles.topBar}>
        <div>
          <p className={styles.annotation}>Maqueta conceptual</p>
          <p className={styles.instructions}>Arrastra para girar o usa los controles de la vista.</p>
        </div>
        <button type="button" onClick={activate} className={styles.activate} aria-disabled={phase === 'loading' || phase === 'ready'}>
          {phase === 'loading' ? 'Cargando 3D…' : phase === 'ready' ? 'Visor 3D activo' : phase === 'fallback' ? 'Reintentar visor 3D' : 'Activar visor 3D'}
        </button>
      </div>
      <div
        className={styles.viewport}
        data-dragging={dragging}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onLostPointerCapture={endDrag}
      >
        {phase !== 'ready' && <AxonometricDiagram geometry={geometry} stage={stage} exploded={exploded} view={view} />}
        {SceneComponent && <SceneComponent geometry={geometry} view={view} stage={stage} exploded={exploded} onReady={ready} onUnavailable={unavailable} />}
        <span className={styles.viewLabel} aria-hidden="true">{exploded ? 'Despiece axonométrico' : 'Vista axonométrica'}</span>
        {stage === 0 && <span className={styles.empty}>Mueve el control de etapas para construir la maqueta.</span>}
      </div>
      <div className={styles.controls}>
        <div className={styles.viewControls} role="group" aria-label="Controles de la vista">
          <button onClick={() => rotate(-Math.PI / 8)} type="button">Girar a la izquierda</button>
          <button onClick={() => rotate(Math.PI / 8)} type="button">Girar a la derecha</button>
          <button onClick={() => zoom(1 / 1.24)} type="button" aria-label="Alejar" disabled={view.zoom <= 0.7}>−</button>
          <button onClick={() => zoom(1.24)} type="button" aria-label="Acercar" disabled={view.zoom >= 2.6}>+</button>
          <button onClick={() => setView(originalView)} type="button">Restablecer vista</button>
          <button onClick={() => setExploded((value) => !value)} type="button" aria-pressed={exploded}>Separar capas</button>
          <button
            onClick={() => {
              if (!playing && stage === geometry.stages) setStage(0);
              setPlaying(!playing);
            }}
            type="button"
          >{playing ? 'Pausar montaje' : 'Reproducir montaje'}</button>
        </div>
        <div className={styles.slider}>
          <label htmlFor={id}>Montaje por etapas</label>
          <input id={id} type="range" min={0} max={geometry.stages} step={1} value={stage} aria-valuetext={stageText} onChange={(event) => {
            setPlaying(false);
            setStage(event.currentTarget.valueAsNumber);
          }} />
          <output htmlFor={id} aria-live="off">{stageText}</output>
        </div>
      </div>
      <p role="status" className={styles.status}>{statusText}</p>
    </div>
  );
}
