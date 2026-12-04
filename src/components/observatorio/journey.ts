export const chapters = [
  {
    name: "Costa",
    title: "Observatorio\nde mareas.",
    caption: "Un estudio de arquitectura pública en el borde del Atlántico.",
    progress: 0,
  },
  {
    name: "Acceso",
    title: "El borde\ndel agua.",
    caption: "Dos alas abiertas al mar enmarcan la llegada al patio.",
    progress: 0.33,
  },
  {
    name: "Galería",
    title: "Dentro\ndel horizonte.",
    caption: "La galería curva acompaña la luz y abre vistas a las olas.",
    progress: 0.64,
  },
  {
    name: "Estructura",
    title: "La forma\nse revela.",
    caption: "La cubierta se eleva para mostrar cómo se ensamblan la estructura y la envolvente.",
    progress: 0.94,
  },
] as const;

export type JourneyState = {
  progress: number;
  orbit: boolean;
  yaw: number;
  tilt: number;
};
