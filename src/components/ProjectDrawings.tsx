"use client";

import { useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import type { Project } from "../lib/projects";
import CasaUmbralPlan from "./CasaUmbralPlan";
import styles from "./ProjectDrawings.module.css";

const drawings = [
  { id: "planta", label: "Plantas" },
  { id: "corte", label: "Corte" },
  { id: "elevacion", label: "Elevación" },
  { id: "zonas", label: "Zonificación" },
  { id: "circulacion", label: "Circulación" },
] as const;

type DrawingMode = (typeof drawings)[number]["id"];
type Level = Project["levels"][number];

const zoneColors = ["#b9b8a0", "#b48b6a", "#8b9f96", "#c2a96d", "#7e8975"];

function MassDiagram({ parts, section }: { parts: Project["modelParts"]; section: boolean }) {
  const min = Math.min(...parts.map(({ position, size }) => position[0] - size[0] / 2));
  const max = Math.max(...parts.map(({ position, size }) => position[0] + size[0] / 2));
  const top = Math.max(...parts.map(({ position, size }) => position[1] + size[1] / 2));
  const scale = Math.min(80 / (max - min), 66 / top);
  const offset = (100 - (max - min) * scale) / 2;
  const baseline = 82;
  const ordered = [...parts].sort((a, b) => a.position[2] - b.position[2]);

  return (
    <g>
      <path d={`M5 ${baseline}H95`} stroke="#8f9486" strokeWidth=".45" />
      {ordered.map(({ position: [x, y, z], size: [width, height, depth], color }, index) => {
        const cut = section && z - depth / 2 <= 0 && z + depth / 2 >= 0;
        const left = offset + (x - width / 2 - min) * scale;
        const above = baseline - (y + height / 2) * scale;
        return (
          <rect
            key={index}
            x={left}
            y={above}
            width={width * scale}
            height={height * scale}
            fill={color}
            fillOpacity={cut ? ".45" : ".14"}
            stroke={cut ? "#e2ddd1" : "#aaa99b"}
            strokeWidth={cut ? ".6" : ".3"}
            strokeDasharray={section && !cut ? "1.4 1.1" : undefined}
          />
        );
      })}
      {section && <path d="M9 82V15m-2 3 2-3 2 3" fill="none" stroke="#b9b8a0" strokeWidth=".45" />}
    </g>
  );
}

function Drawing({ project, level, mode }: { project: Project; level: Level; mode: DrawingMode }) {
  const id = useId().replaceAll(":", "");
  const diagramId = `drawing-${id}`;
  const label = drawings.find(({ id }) => id === mode)?.label;
  const isLevelDrawing = mode === "planta" || mode === "zonas" || mode === "circulacion";
  const diagramTitle = `${label} conceptual de ${project.title}${isLevelDrawing ? ` — ${level.name}` : ""}`;
  const points = level.circulation.map(([x, y]) => `${x},${y}`).join(" ");
  const start = level.circulation[0];
  const end = level.circulation.at(-1);

  if (project.slug === "casa-umbral" && mode === "planta" && (level.name === "Planta de acceso" || level.name === "Nivel de jardín")) {
    return <CasaUmbralPlan level={level} title={diagramTitle} id={id} colors={zoneColors} />;
  }

  return (
    <svg viewBox="0 0 100 100" className={styles.diagram} role="img" aria-labelledby={diagramId}>
      <title id={diagramId}>{diagramTitle}</title>
      <defs>
        <pattern id={`grid-${id}`} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 5V0H5" fill="none" stroke="#53574c" strokeWidth=".16" />
        </pattern>
        <marker id={`route-${id}`} orient="auto" markerWidth="4" markerHeight="4" refX="1.7" refY="2" markerUnits="userSpaceOnUse">
          <path d="m0 0 3 2-3 2Z" fill="#e7d19a" />
        </marker>
      </defs>
      <rect width="100" height="100" fill="#191c18" />
      <rect x="5" y="5" width="90" height="90" fill={`url(#grid-${id})`} stroke="#53574c" strokeWidth=".2" />
      {isLevelDrawing ? (
        <g>
          {level.zones.map(({ name, x, y, width, depth }, index) => (
            <g key={name}>
              <rect
                x={x}
                y={y}
                width={width}
                height={depth}
                fill={zoneColors[index % zoneColors.length]}
                fillOpacity={mode === "zonas" ? ".47" : ".10"}
                stroke="#dedbd1"
                strokeWidth={mode === "planta" ? ".55" : ".3"}
              />
              <text x={x + width / 2} y={y + depth / 2} textAnchor="middle" dominantBaseline="middle" fill="#f2eee5" fontSize="2.6">
                {index + 1}
              </text>
            </g>
          ))}
          {mode === "circulacion" && start && end && (
            <g>
              <polyline points={points} fill="none" stroke="#e7d19a" strokeWidth=".65" strokeDasharray="1.8 .8" markerEnd={`url(#route-${id})`} />
              <circle cx={start[0]} cy={start[1]} r="1" fill="#e7d19a" />
            </g>
          )}
        </g>
      ) : (
        <MassDiagram parts={project.modelParts} section={mode === "corte"} />
      )}
      <path d="M5 9V5h4m82 0h4v4m0 82v4h-4m-82 0H5v-4" fill="none" stroke="#a4a595" strokeWidth=".45" />
    </svg>
  );
}

export default function ProjectDrawings({ project }: { project: Project }) {
  const [mode, setMode] = useState<DrawingMode>("planta");
  const [levelIndex, setLevelIndex] = useState(0);
  const [zoom, setZoom] = useState(100);
  const dialog = useRef<HTMLDialogElement>(null);
  const enlargeButton = useRef<HTMLButtonElement>(null);
  const id = useId();
  const level = project.levels[levelIndex];
  const isLevelDrawing = mode === "planta" || mode === "zonas" || mode === "circulacion";
  const tabText = drawings.find(({ id }) => id === mode)?.label;

  function onTabKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const moves: Record<string, number> = {
      ArrowLeft: (index + drawings.length - 1) % drawings.length,
      ArrowRight: (index + 1) % drawings.length,
      Home: 0,
      End: drawings.length - 1,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setMode(drawings[next].id);
    document.getElementById(`${id}-tab-${drawings[next].id}`)?.focus();
  }

  function openDrawing() {
    setZoom(100);
    dialog.current?.showModal();
  }

  return (
    <div className={styles.viewer}>
      <div className={styles.tabs} role="tablist" aria-label="Tipo de esquema">
        {drawings.map(({ id: value, label }, index) => (
          <button
            type="button"
            key={value}
            id={`${id}-tab-${value}`}
            role="tab"
            tabIndex={mode === value ? 0 : -1}
            aria-selected={mode === value}
            aria-controls={`${id}-panel`}
            onKeyDown={(event) => onTabKey(event, index)}
            onClick={() => setMode(value)}
          >{label}</button>
        ))}
      </div>
      <div id={`${id}-panel`} className={styles.panel} role="tabpanel" aria-labelledby={`${id}-tab-${mode}`}>
        <div className={styles.sheet}>
          <Drawing project={project} level={level} mode={mode} />
        </div>
        <aside className={styles.info}>
          <p className={styles.label}>Estudio conceptual · sin escala</p>
          <h3>{isLevelDrawing ? level.name : tabText}</h3>
          {isLevelDrawing ? (
            <>
              <div className={styles.levels} role="group" aria-label="Nivel del esquema">
                {project.levels.map(({ name }, index) => (
                  <button
                    type="button"
                    key={name}
                    aria-pressed={levelIndex === index}
                    onClick={() => setLevelIndex(index)}
                  >{name}</button>
                ))}
              </div>
              <p>{level.description}</p>
              <ol className={styles.legend}>
                {level.zones.map(({ name }, index) => (
                  <li key={name}><span aria-hidden="true" style={{ background: zoneColors[index % zoneColors.length] }}>{index + 1}</span>{name}</li>
                ))}
              </ol>
              {mode === "circulacion" && <p className={styles.routeKey}>Trazo discontinuo · circulación principal</p>}
            </>
          ) : (
            <p>{mode === "corte"
              ? "Relación en altura entre los cuerpos de la maqueta. El trazo sólido destaca los volúmenes atravesados y el discontinuo indica los que quedan en proyección."
              : "Perfil conceptual extraído de la maqueta volumétrica. Permite leer la altura relativa y la posición de las piezas."}</p>
          )}
          <button type="button" ref={enlargeButton} onClick={openDrawing} className={styles.enlarge}>Ampliar esquema</button>
        </aside>
      </div>
      <dialog
        ref={dialog}
        className={styles.dialog}
        aria-labelledby={`${id}-dialog-title`}
        onClose={() => enlargeButton.current?.focus()}
      >
        <div className={styles.toolbar}>
          <h3 id={`${id}-dialog-title`}>{tabText}{isLevelDrawing && ` · ${level.name}`}</h3>
          <button type="button" onClick={() => dialog.current?.close()} autoFocus>Cerrar</button>
        </div>
        <div className={styles.zoomTools} role="group" aria-label="Ampliación">
          <button type="button" disabled={zoom === 100} aria-label="Reducir" onClick={() => setZoom((value) => value - 25)}>−</button>
          <output aria-live="polite">{zoom}%</output>
          <button type="button" disabled={zoom === 200} aria-label="Aumentar" onClick={() => setZoom((value) => value + 25)}>+</button>
        </div>
        <div className={styles.zoomViewport} tabIndex={0} aria-label="Esquema ampliado desplazable">
          <div style={{ width: `${zoom}%` }}><Drawing project={project} level={level} mode={mode} /></div>
        </div>
        <p className={styles.dialogNote}>Esquema conceptual sin escala. Material de demostración.</p>
      </dialog>
    </div>
  );
}
