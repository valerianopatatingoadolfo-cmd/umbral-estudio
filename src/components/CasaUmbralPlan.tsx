import type { ProjectLevel } from "../lib/projects";
import styles from "./ProjectDrawings.module.css";

const ink = "#383932";
const fine = "#79756a";
const glazing = "#577a76";
const foliage = "#718268";
const accent = "#94563e";

const accessMarkers: [number, number][] = [
  [28, 53], [53, 64], [68, 45], [51, 32], [53, 80],
];
const gardenMarkers: [number, number][] = [[34, 67], [68, 64], [53, 72]];

function OliveTree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-4.7-1.7C-5.5-3.5-3.5-4.7-1.6-4.5-.9-6 1.8-5.6 2.5-4.2 4.6-4.1 5.4-2.6 4.8-.8 6 .5 5 2.7 3.2 3.1 2.8 4.7.1 5.2-1.3 4.3-3.4 5-5.3 3.3-4.7 1.8-6.4.7-6.2-.8-4.7-1.7Z" fill="#c7cfb5" stroke={foliage} strokeWidth=".26" />
      <path d="M-3.1-1.8q2 0 3.1 2l3.3 1.5M-2 3.1l2-2.9 1.8-3.5M-2.4-3.3Q0-3.5.6-2.1M1.7 2.6q1.9-.1 2.1-2M-3.3 2.1q-1-1.1.2-2.2" fill="none" stroke={foliage} strokeWidth=".24" />
      <circle r=".45" fill={foliage} />
    </g>
  );
}

function Stair({ x, y, direction = 1 }: { x: number; y: number; direction?: 1 | -1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${direction === 1 ? 0 : 180})`} fill="none" stroke={fine} strokeWidth=".22">
      <rect x="-2.8" y="-5.5" width="5.6" height="11" />
      <path d="M-2.8-4.1h5.6m-5.6 1.35h5.6m-5.6 1.35h5.6m-5.6 1.35h5.6m-5.6 1.35h5.6m-5.6 1.35h5.6m-5.6 1.35h5.6" />
      <path d="M0-4.4v8.75m-1-1.2 1 1.2 1-1.2" stroke={ink} strokeWidth=".31" />
    </g>
  );
}

function AccessLayout() {
  return (
    <>
      <g fill="none" stroke={ink} strokeWidth=".76" strokeLinejoin="round" strokeLinecap="square">
        <path d="M12 74V21h36m8 0h32v53M12 74h7m15 0h7V63m0-21v-7m0-6v-8M63 74h5m15 0h5M63 74V51m0-7v-9m0-6v-8" />
      </g>
      <g fill="none" stroke={ink} strokeWidth=".47">
        <path d="M63 48h4.3m5.7 0h15M80 21v9h8M83 48v5h5M12 34h5m-5 10h5" />
      </g>
      <g fill="none" stroke={glazing} strokeWidth=".24">
        <path d="M19 73.5h15m-15 1h15m-10-1v1m5-1v1M68 73.5h15m-15 1h15m-10-1v1m5-1v1M40.6 42v21m.8-21v21m-.8-14h.8m-.8 7h.8M42 37h20m-20 .8h20m-13-.8v.8m6-.8v.8M88 32v10m-.8-10v10m0-5h.8" />
      </g>
      <g fill="none" stroke={fine} strokeWidth=".24">
        <path d="M48 21v8a8 8 0 0 0 8-8M41 29h-6a6 6 0 0 0 6 6M63 29h6a6 6 0 0 1-6 6M63 44h7a7 7 0 0 1-7 7M67.3 48v5.7A5.7 5.7 0 0 0 73 48" />
        <path d="M13.5 22.5H36v3.4H17v19.6h-3.5ZM18.3 32.5h2.8v10.4h-2.8Z" fill="#ded3bf" />
        <rect x="23.5" y="33" width="10.7" height="5.7" rx="1" fill="#e5d8c4" />
        <path d="M25.1 32.7v-1.4h2.3v1.4m2 0v-1.4h2.3v1.4m-6.6 6.3v1.4h2.3V39m2 0v1.4h2.3V39" />
        <rect x="15.5" y="59" width="15.5" height="5.4" rx=".75" fill="#e2d1b9" />
        <path d="M17 59.4v4.5m11.8-4.5v4.5m-11.8-3h11.8M23 61v2.9" />
        <rect x="19.5" y="67" width="7.2" height="3.5" rx="1.7" />
        <rect x="29.8" y="65.5" width="4.3" height="4.3" rx=".6" />
        <rect x="71.5" y="26.5" width="7.5" height="11.5" rx=".5" fill="#e3d6c1" />
        <path d="M71.5 30h7.5m-4.9-3.5v3.5m2.5-3.5v3.5m-5.1 1.4h7.5M80.7 23h5.6v4.8h-5.6zM82.3 25.4h2.4" />
        <rect x="73.2" y="55.5" width="8.3" height="11.5" rx=".5" fill="#e3d6c1" />
        <path d="M73.2 59h8.3m-5.6-3.5V59m2.9-3.5V59m-5.6 1.4h8.3M64.6 56h4.5v10.5h-4.5m1 0V56M14 69h3v4h-3Z" />
        <path d="M51 15h3.8m-3.8 1.3h3.8m-3.8 1.3h3.8" stroke={accent} />
      </g>
      <Stair x={58} y={30.8} />
      <OliveTree x={53} y={54} scale={1.25} />
      <path d="M44 43q3.8 3.5 4.8 12.3m10.5-9.4q-1.9 3.2-2 11.8M48 67q5 1.8 11 0" fill="none" stroke={foliage} strokeWidth=".19" />
      <path d="M12 75v9h76v-9M12 79h76M18 75v9m6-9v9m6-9v9m6-9v9m6-9v9m6-9v9m6-9v9m6-9v9m6-9v9m6-9v9m6-9v9m6-9v9" fill="none" stroke={fine} strokeWidth=".21" />
      <g fill={ink}>
        <path d="M12.4 77.6h1v1h-1zm24.7 0h1v1h-1zm25 0h1v1h-1zm24.5 0h1v1h-1z" />
      </g>
    </>
  );
}

function GardenLayout() {
  return (
    <>
      <path d="M12 46V21h76v25M41 22v22m22-22v22M42 37h20" fill="none" stroke={fine} strokeWidth=".26" strokeDasharray="1.2 1" />
      <path d="M14 46h25m-25-2h25m27 2h20m-20-2h20M11 78v7h29m22 0h27v-7" fill="none" stroke={fine} strokeWidth=".25" />
      <path d="M12 74V48h29v8.5m0 6.5v11h-7m-14 0h-8M63 48h25v26H63V63m0-6.5V48" fill="none" stroke={ink} strokeWidth=".76" strokeLinejoin="round" />
      <path d="M20 73.6h14m-14 .8h14m-9.3-.8v.8m4.6-.8v.8" fill="none" stroke={glazing} strokeWidth=".24" />
      <path d="M41 56.5h-6.5A6.5 6.5 0 0 0 41 63M63 56.5h6.5A6.5 6.5 0 0 1 63 63" fill="none" stroke={fine} strokeWidth=".26" />
      <path d="M14 50h21v4.2H14zM14 54.2h3.8v16H14zm9.4 2.8h9.3v4.8h-9.3zM26 62.5h4v2.3h-4zM65 50h20.9v3.7H65zm17.6 11h3.3v10.8h-3.3z" fill="#ddd0b8" stroke={fine} strokeWidth=".25" />
      <rect x="72.5" y="61.2" width="7.2" height="8.5" rx="1" fill="#d5ddd2" stroke={glazing} strokeWidth=".23" />
      <path d="M72.5 63h7.2m-3.6-.5v6.2M51 76h6m-6 1.5h6m-6 1.5h6m-6 1.5h6m-6 1.5h6m-6 1.5h6" fill="none" stroke={glazing} strokeWidth=".22" />
      <Stair x={55.5} y={51.5} direction={-1} />
      <OliveTree x={47.2} y={66} scale={.75} />
      <OliveTree x={58.9} y={70.5} scale={.62} />
      <OliveTree x={26.5} y={35} scale={.9} />
      <OliveTree x={75} y={35} scale={.9} />
    </>
  );
}

export default function CasaUmbralPlan({
  level,
  title,
  id,
  colors,
}: {
  level: ProjectLevel;
  title: string;
  id: string;
  colors: string[];
}) {
  const garden = level.name === "Nivel de jardín";
  const markers = garden ? gardenMarkers : accessMarkers;
  const drawingTitle = `drawing-${id}`;
  const pattern = (part: string) => `url(#${part}-${id})`;

  return (
    <svg viewBox="0 0 100 97" className={`${styles.diagram} ${styles.detailDiagram}`} role="img" aria-labelledby={drawingTitle}>
      <title id={drawingTitle}>{title}</title>
      <defs>
        <pattern id={`wood-${id}`} width="5.7" height="2.3" patternUnits="userSpaceOnUse">
          <rect width="5.7" height="2.3" fill="#e9dfcc" />
          <path d="M0 0h5.7M1.2 0v2.3" stroke="#a79073" strokeOpacity=".42" strokeWidth=".13" />
        </pattern>
        <pattern id={`gravel-${id}`} width="1.8" height="1.5" patternUnits="userSpaceOnUse">
          <rect width="1.8" height="1.5" fill="#dadfcb" />
          <path d="M.2.5h.17m.7.65h.16m.35-.8h.12" stroke={foliage} strokeOpacity=".65" strokeWidth=".14" strokeLinecap="round" />
        </pattern>
        <pattern id={`stone-${id}`} width="4.2" height="3.1" patternUnits="userSpaceOnUse">
          <rect width="4.2" height="3.1" fill="#e5dfd0" />
          <path d="M0 0h4.2M0 1.55h4.2M0 0v1.55m2.1 0V3.1" stroke="#9b9283" strokeOpacity=".64" strokeWidth=".12" />
        </pattern>
      </defs>
      <rect width="100" height="97" fill="#eee8da" />
      <path d="M5 13V11h2m86 0h2v2M5 84v2h2m86 0h2v-2" fill="none" stroke={accent} strokeWidth=".23" />
      <path d="M5 8.9h90M5 88.2h90" stroke="#b3a99a" strokeWidth=".21" />
      <text x="5" y="6.4" fill={ink} fontSize="2.8" letterSpacing=".23">CASA UMBRAL</text>
      <text x="95" y="6.4" fill={ink} fontSize="2.35" textAnchor="end">{level.name.toUpperCase()}</text>
      <text x="5" y="93.3" fill={ink} fontSize="2.65">ESTUDIO CONCEPTUAL</text>
      <text x="95" y="93.3" fill={ink} fontSize="2.45" textAnchor="end">SIN ESCALA</text>
      <g fill="none" stroke="#a4a589" strokeWidth=".17" opacity=".8">
        <path d="M6 26c7-2 12-9 17-10s11 0 17-.5m-34 3c8-1 10-5 16-6M6 33c2.3-.8 3.7-2.1 4.6-3.9m-4.6 9.5c1.7-.4 2.9-.9 4.6-2.4M60 14c9 1 19 1.4 25 2.4 4 .7 7.2 2.3 9 5m-26-8c12 1 20 .5 26 3.7M89.5 31q4 3.5 4.5 9.8m-4.6 6.1q3 2 4.6 7m-4.6 4.7q2.8 1.6 4.6 7m-1 8.9 1 1.8" />
      </g>
      <g fill={accent} stroke={accent} strokeWidth=".2">
        <path d="M51.8 18.4h2l-1 1.6z" />
        {!garden && <text x="52.8" y="13.8" stroke="none" fontSize="2.2" textAnchor="middle">ACCESO</text>}
      </g>
      {level.zones.map(({ name, x, y, width, depth }) => (
        <rect key={name} x={x} y={y} width={width} height={depth} fill={pattern(
          name === "Patio" || name === "Jardín" ? "gravel" : name === "Galería" || name === "Porche" ? "stone" : "wood",
        )} />
      ))}
      {garden ? <GardenLayout /> : <AccessLayout />}
      {level.zones.map(({ name, x, y, width, depth }, index) => {
        const [markerX, markerY] = markers[index] ?? [x + width / 2, y + depth / 2];
        return (
          <g key={name}>
            <circle cx={markerX} cy={markerY} r="2.05" fill={colors[index % colors.length]} stroke="#f8f4e9" strokeWidth=".42" />
            <text x={markerX} y={markerY} textAnchor="middle" dominantBaseline="central" fill="#252720" fontSize="2.8" fontWeight="700">{index + 1}</text>
          </g>
        );
      })}
    </svg>
  );
}
