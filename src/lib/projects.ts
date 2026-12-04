export const categories = [
  "Arquitectura residencial",
  "Edificios multifamiliares",
  "Arquitectura hospitalaria",
  "Equipamientos públicos",
  "Diseño de interiores",
  "Urbanismo y paisajismo",
] as const;

export type ProjectCategory = (typeof categories)[number];

export interface ProjectZone {
  name: string;
  x: number;
  y: number;
  width: number;
  depth: number;
}

export interface ProjectLevel {
  name: string;
  description: string;
  zones: ProjectZone[];
  circulation: [number, number][];
}

export interface ModelPart {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  layer: number;
}

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  categoryShort: string;
  location: string;
  year: string;
  summary: string;
  concept: string;
  context: string;
  process: { title: string; text: string }[];
  structure: string;
  materials: { name: string; description: string; color: string }[];
  levels: ProjectLevel[];
  modelParts: ModelPart[];
  facts: { label: string; value: string }[];
  image: string;
  interior: string;
  imageAlt: string;
  interiorAlt: string;
  virtualTour?: { href: string; label: string };
}

// The geometry uses normalized diagram and model coordinates, without construction dimensions.
const projectStudies: Omit<Project, "image" | "interior">[] = [
  {
    slug: "casa-umbral",
    title: "Casa Umbral",
    category: "Arquitectura residencial",
    categoryShort: "Residencial",
    location: "Paisaje mediterráneo",
    year: "2026",
    summary: "Un patio de olivos organiza la vida de la casa y filtra el paso entre el paisaje y los ámbitos íntimos.",
    concept: "La casa se forma con dos piezas bajas unidas por una galería. Cada pieza mira al patio desde una profundidad distinta. La cubierta se prolonga hacia el jardín para sostener la vida exterior en las horas de más luz.",
    context: "El estudio imagina una parcela mediterránea en ligera pendiente, con brisas de tarde y vistas hacia el sur. El acceso se sitúa en el borde alto. Hacia el poniente, los espacios de servicio protegen las estancias y el patio prolonga la vista a través de los olivos.",
    process: [
      { title: "Reconocer la pendiente", text: "Trazar la llegada desde la cota alta y usar el descenso para graduar la intimidad." },
      { title: "Abrir el patio", text: "Separar los cuerpos de día y de noche alrededor de un jardín que recibe ambas orientaciones." },
      { title: "Habitar el umbral", text: "Prolongar la cubierta sobre el porche y reservar el vidrio para los frentes en sombra." },
    ],
    structure: "El estudio plantea muros de hormigón como apoyo de las cubiertas y un marco más ligero en la galería del patio. La continuidad de la cubierta y la sombra del porche orientan la expresión constructiva.",
    materials: [
      { name: "Hormigón color arena", description: "Envolvente y porche con acabado de tabla.", color: "#bd9d7d" },
      { name: "Roble", description: "Carpinterías y revestimiento en las estancias.", color: "#806044" },
      { name: "Vidrio", description: "Paños protegidos que prolongan la mirada hacia el patio.", color: "#819491" },
    ],
    levels: [
      {
        name: "Planta de acceso",
        description: "La sala y las habitaciones se sitúan en alas opuestas. La galería distribuye desde la llegada y enmarca el patio.",
        zones: [
          { name: "Sala y comedor", x: 12, y: 21, width: 29, depth: 53 },
          { name: "Patio", x: 42, y: 38, width: 20, depth: 34 },
          { name: "Dormitorios", x: 63, y: 21, width: 25, depth: 53 },
          { name: "Galería", x: 42, y: 21, width: 20, depth: 16 },
          { name: "Porche", x: 12, y: 75, width: 76, depth: 9 },
        ],
        circulation: [[52, 12], [52, 29], [26, 29], [26, 57], [26, 79], [75, 79]],
      },
      {
        name: "Nivel de jardín",
        description: "Un taller se abre al jardín, junto al depósito de agua y el espacio de apoyo.",
        zones: [
          { name: "Taller", x: 12, y: 48, width: 29, depth: 26 },
          { name: "Apoyo", x: 63, y: 48, width: 25, depth: 26 },
          { name: "Jardín", x: 42, y: 48, width: 20, depth: 36 },
        ],
        circulation: [[52, 85], [52, 60], [25, 60]],
      },
    ],
    modelParts: [
      // Site, paving and the stepped approach.
      { position: [0, 0.075, 0], size: [14, 0.15, 9], color: "#8d8672", layer: 0 },
      { position: [-3.75, 0.29, -0.2], size: [4.5, 0.28, 6.2], color: "#ad8e70", layer: 1 },
      { position: [3.55, 0.29, -0.2], size: [4.1, 0.28, 6.2], color: "#ad8e70", layer: 1 },
      { position: [0, 0.29, -2.35], size: [3.04, 0.28, 1.9], color: "#c9b399", layer: 1 },
      { position: [-0.2, 0.29, 3.31], size: [11.6, 0.28, 0.82], color: "#c9b399", layer: 1 },
      { position: [0, 0.24, 3.82], size: [3.5, 0.18, 0.26], color: "#bcaa90", layer: 1 },
      { position: [0, 0.20, 4.08], size: [3.5, 0.10, 0.26], color: "#ad9d85", layer: 1 },
      { position: [0, 0.185, -0.3], size: [2.9, 0.07, 2.14], color: "#a39c83", layer: 1 },
      { position: [-1.11, 0.32, 1.64], size: [0.74, 0.34, 2.35], color: "#a99880", layer: 1 },
      { position: [0.38, 0.29, 1.62], size: [1.56, 0.28, 2.38], color: "#c7b097", layer: 1 },
      { position: [1.28, 0.29, 1.02], size: [0.44, 0.28, 3.58], color: "#c7b097", layer: 1 },

      // The two wings, the entry opening and the interior partition.
      { position: [-5.88, 1.705, -0.24], size: [0.24, 2.55, 6.12], color: "#bda48b", layer: 2 },
      { position: [5.49, 1.625, -0.24], size: [0.24, 2.39, 6.12], color: "#bda48b", layer: 2 },
      { position: [-3.44, 1.705, -3.18], size: [4.63, 2.55, 0.24], color: "#bda48b", layer: 2 },
      { position: [3.19, 1.625, -3.18], size: [4.36, 2.39, 0.24], color: "#bda48b", layer: 2 },
      { position: [0, 2.765, -3.18], size: [2.06, 0.11, 0.24], color: "#bda48b", layer: 2 },
      { position: [-1.56, 1.705, -2.91], size: [0.24, 2.55, 0.30], color: "#bda48b", layer: 2 },
      { position: [1.56, 1.625, -2.91], size: [0.24, 2.39, 0.30], color: "#bda48b", layer: 2 },
      { position: [-1.56, 1.705, -1.20], size: [0.24, 2.55, 1.16], color: "#bda48b", layer: 2 },
      { position: [1.56, 1.625, -1.20], size: [0.24, 2.39, 1.16], color: "#bda48b", layer: 2 },
      { position: [-1.56, 2.72, -2.27], size: [0.24, 0.52, 0.98], color: "#bda48b", layer: 2 },
      { position: [1.56, 2.64, -2.27], size: [0.24, 0.36, 0.98], color: "#bda48b", layer: 2 },
      { position: [-1.56, 1.705, 2.58], size: [0.24, 2.55, 0.48], color: "#bda48b", layer: 2 },
      { position: [1.56, 1.625, 2.58], size: [0.24, 2.39, 0.48], color: "#bda48b", layer: 2 },
      { position: [3.6, 1.6, -0.42], size: [3.52, 2.34, 0.13], color: "#c4b49f", layer: 2 },

      // Glazing, recessed mullions and the covered gallery.
      { position: [-3.73, 1.68, 2.7], size: [4.05, 2.41, 0.06], color: "#788a84", layer: 3 },
      { position: [3.48, 1.605, 2.7], size: [3.6, 2.27, 0.06], color: "#7c8b84", layer: 3 },
      { position: [-1.56, 1.68, 0.86], size: [0.06, 2.41, 2.98], color: "#788a84", layer: 3 },
      { position: [1.56, 1.605, 0.86], size: [0.06, 2.27, 2.98], color: "#788a84", layer: 3 },
      { position: [0, 1.575, -1.46], size: [2.89, 2.23, 0.06], color: "#82918a", layer: 3 },
      { position: [0, 1.575, -3.18], size: [2.02, 2.23, 0.078], color: "#8f7358", layer: 3 },
      ...[-5.75, -4.4, -3.05, -1.7].map((x): ModelPart => ({
        position: [x, 1.68, 2.7], size: [0.072, 2.5, 0.11], color: "#423e35", layer: 3,
      })),
      ...[1.68, 2.88, 4.08, 5.28].map((x): ModelPart => ({
        position: [x, 1.605, 2.7], size: [0.072, 2.35, 0.11], color: "#423e35", layer: 3,
      })),
      ...[-0.6, 0.38, 1.36, 2.33].flatMap((z): ModelPart[] => [
        { position: [-1.56, 1.68, z], size: [0.11, 2.5, 0.072], color: "#423e35", layer: 3 },
        { position: [1.56, 1.605, z], size: [0.11, 2.35, 0.072], color: "#423e35", layer: 3 },
      ]),
      ...[-1.44, -0.48, 0.48, 1.44].map((x): ModelPart => ({
        position: [x, 1.575, -1.46], size: [0.072, 2.29, 0.11], color: "#423e35", layer: 3,
      })),
      { position: [-3.73, 2.91, 2.7], size: [4.12, 0.055, 0.11], color: "#423e35", layer: 3 },
      { position: [3.48, 2.76, 2.7], size: [3.66, 0.055, 0.11], color: "#423e35", layer: 3 },
      { position: [0, 2.73, -1.46], size: [2.96, 0.055, 0.11], color: "#423e35", layer: 3 },

      // Furniture and the planted courtyard are visible with the roof removed.
      { position: [-4.81, 0.64, 1.21], size: [0.94, 0.42, 1.8], color: "#c9b8a0", layer: 4 },
      { position: [-5.18, 0.88, 1.21], size: [0.2, 0.31, 1.8], color: "#c9b8a0", layer: 4 },
      { position: [-3.76, 0.59, 1.12], size: [0.58, 0.32, 1.12], color: "#876347", layer: 4 },
      { position: [-3.66, 0.77, -1.68], size: [1.8, 0.14, 0.82], color: "#a88360", layer: 4 },
      { position: [-3.66, 0.57, -1.68], size: [1.16, 0.28, 0.34], color: "#836347", layer: 4 },
      { position: [-5.39, 0.82, -1.96], size: [0.62, 0.78, 1.8], color: "#9b7352", layer: 4 },
      { position: [3.89, 0.61, 1.16], size: [1.38, 0.36, 1.91], color: "#b29a7e", layer: 4 },
      { position: [3.89, 0.83, 1.45], size: [1.32, 0.11, 1.32], color: "#d7c9b4", layer: 4 },
      { position: [3.89, 0.9, 0.52], size: [1.32, 0.16, 0.37], color: "#e0d2bc", layer: 4 },
      { position: [-1.11, 0.5, 1.64], size: [0.63, 0.06, 2.24], color: "#7d8469", layer: 4 },
      { position: [-1.03, 1.06, 1.52], size: [0.14, 1.06, 0.14], color: "#766248", layer: 4 },
      { position: [-0.83, 1.61, 1.56], size: [1.1, 0.43, 0.76], color: "#687559", layer: 4 },
      { position: [-1.11, 0.65, 2.35], size: [0.52, 0.25, 0.57], color: "#879072", layer: 4 },

      // Separate roof plates keep the courtyard open and readable.
      { position: [-3.75, 3.14, -0.03], size: [4.75, 0.32, 6.82], color: "#c8ae94", layer: 5 },
      { position: [3.55, 2.98, -0.03], size: [4.36, 0.32, 6.82], color: "#c8ae94", layer: 5 },
      { position: [0, 2.92, -2.32], size: [2.83, 0.20, 2.1], color: "#bba68c", layer: 5 },
    ],
    facts: [
      { label: "Programa", value: "Vivienda unifamiliar" },
      { label: "Escala", value: "Dos niveles" },
      { label: "Entorno", value: "Parcela mediterránea hipotética" },
      { label: "Fase", value: "Estudio conceptual" },
    ],
    imageAlt: "Vivienda de hormigón color arena y vidrio integrada en un paisaje mediterráneo",
    interiorAlt: "Estancia doméstica de tonos naturales abierta al patio y a los olivos",
  },
  {
    slug: "conjunto-terrazas",
    title: "Conjunto Terrazas",
    category: "Edificios multifamiliares",
    categoryShort: "Multifamiliar",
    location: "Ladera urbana",
    year: "2026",
    summary: "Viviendas escalonadas en torno a un jardín vecinal, con terrazas profundas que prolongan las estancias.",
    concept: "Las viviendas se agrupan en cuerpos escalonados que siguen el desnivel de la calle. Cada retroceso libera una terraza. En la planta baja, el jardín y la lavandería común comparten el tramo más ancho del recorrido vecinal.",
    context: "La implantación imagina una manzana abierta en una ciudad de clima templado. La calle de acceso recorre la parte alta y un paseo peatonal bordea la parte baja. Los retranqueos escalonados permiten recibir luz y reducir la percepción de altura desde el paseo.",
    process: [
      { title: "Seguir la ladera", text: "Escalonar la base de los cuerpos para acompañar el desnivel y mantener accesos legibles." },
      { title: "Liberar el centro", text: "Reservar el patio para usos compartidos y conectar los zaguanes a través del jardín." },
      { title: "Espesar las terrazas", text: "Graduar la privacidad con jardineras y disponer sombra sobre las estancias orientadas a poniente." },
    ],
    structure: "Una retícula conceptual de pilares y forjados admite variaciones en la distribución doméstica. Los núcleos de escaleras agrupan las instalaciones y definen la posición de las pasarelas comunes.",
    materials: [
      { name: "Ladrillo cocido", description: "Fachadas ventiladas y celosías de las logias.", color: "#93634d" },
      { name: "Hormigón", description: "Zócalo y bordes continuos de las terrazas.", color: "#b4a293" },
      { name: "Acero pintado", description: "Barandillas y estructura ligera exterior.", color: "#45443f" },
    ],
    levels: [
      {
        name: "Planta baja",
        description: "A través del jardín se llega al salón vecinal, los accesos a viviendas y el paseo.",
        zones: [
          { name: "Viviendas", x: 12, y: 21, width: 30, depth: 48 },
          { name: "Jardín común", x: 43, y: 35, width: 24, depth: 41 },
          { name: "Salón vecinal", x: 68, y: 21, width: 20, depth: 33 },
          { name: "Acceso", x: 43, y: 17, width: 24, depth: 17 },
        ],
        circulation: [[55, 12], [55, 26], [55, 52], [79, 52], [79, 66], [88, 75]],
      },
      {
        name: "Planta tipo",
        description: "Las viviendas se alinean hacia la mejor orientación. Un pasaje interior conecta los núcleos.",
        zones: [
          { name: "Vivienda A", x: 12, y: 27, width: 24, depth: 38 },
          { name: "Vivienda B", x: 37, y: 27, width: 23, depth: 38 },
          { name: "Vivienda C", x: 61, y: 27, width: 27, depth: 38 },
          { name: "Terrazas", x: 12, y: 66, width: 76, depth: 12 },
          { name: "Pasaje", x: 12, y: 17, width: 76, depth: 9 },
        ],
        circulation: [[16, 22], [80, 22], [80, 42]],
      },
      {
        name: "Último nivel",
        description: "El último cuerpo se retranquea para liberar una terraza común sobre el jardín.",
        zones: [
          { name: "Viviendas", x: 32, y: 31, width: 56, depth: 32 },
          { name: "Azotea", x: 12, y: 31, width: 19, depth: 32 },
        ],
        circulation: [[77, 25], [77, 45], [21, 45]],
      },
    ],
    modelParts: [
      { position: [0, 0.1, 0], size: [14, 0.2, 9], color: "#8a8276", layer: 0 },
      { position: [0, 0.35, 0], size: [12, 0.55, 7], color: "#ae9a86", layer: 1 },
      { position: [-2.35, 1.1, -1], size: [7.3, 1.15, 4.85], color: "#88604e", layer: 2 },
      { position: [3.65, 1.1, 0.45], size: [4.5, 1.15, 5.2], color: "#a36f52", layer: 2 },
      { position: [-1.25, 1.76, -0.95], size: [9.6, 0.24, 5.05], color: "#bd9d86", layer: 3 },
      { position: [-1.28, 2.47, -1.1], size: [9.25, 1.16, 3.85], color: "#a36f52", layer: 3 },
      { position: [-0.6, 3.14, -1.15], size: [7.9, 0.22, 4.1], color: "#bd9d86", layer: 4 },
      { position: [-0.6, 3.85, -1.55], size: [7.65, 1.2, 3.1], color: "#a36f52", layer: 4 },
      { position: [0.15, 4.55, -1.65], size: [6.3, 0.22, 3.15], color: "#bd9d86", layer: 5 },
      { position: [-4.45, 1.83, 2.25], size: [2.2, 0.3, 0.72], color: "#747c66", layer: 5 },
    ],
    facts: [
      { label: "Programa", value: "Vivienda agrupada y espacios colectivos" },
      { label: "Escala", value: "Tres niveles principales" },
      { label: "Entorno", value: "Manzana abierta hipotética" },
      { label: "Fase", value: "Estudio conceptual" },
    ],
    imageAlt: "Conjunto de viviendas escalonadas con fachadas de ladrillo y terrazas",
    interiorAlt: "Interior de vivienda colectiva con luz natural y relación con una terraza",
  },
  {
    slug: "centro-de-cuidados",
    title: "Centro de Cuidados",
    category: "Arquitectura hospitalaria",
    categoryShort: "Hospitalaria",
    location: "Borde periurbano",
    year: "2026",
    summary: "Un equipamiento asistencial de escala baja con jardines que orientan el recorrido y ofrecen espacios de pausa.",
    concept: "Los ámbitos de consulta, acompañamiento y rehabilitación rodean un jardín central. Un corredor con bancos permite esperar junto al patio. Los accesos públicos y los ámbitos de apoyo se organizan en bordes distintos.",
    context: "El escenario se sitúa en un borde periurbano con vivienda al norte y un corredor de vegetación al sur. El acceso peatonal se vincula al barrio. La secuencia hacia el jardín favorece una llegada fácil de reconocer desde el exterior.",
    process: [
      { title: "Reconocer llegadas", text: "Situar el acceso público a la vista desde el eje peatonal y distinguir los ámbitos de apoyo." },
      { title: "Agrupar por actividad", text: "Distribuir consulta y rehabilitación en pabellones conectados por el patio." },
      { title: "Trabajar la orientación", text: "Usar vistas al jardín y cambios de textura como referencias en los recorridos." },
    ],
    structure: "El volumen estudia una estructura modular con uniones secas entre los cuerpos. La separación entre la estructura principal y las divisiones interiores facilita imaginar cambios de programa.",
    materials: [
      { name: "Terracota clara", description: "Revestimiento exterior que matiza la escala de los cuerpos bajos.", color: "#bd907a" },
      { name: "Madera clara", description: "Revestimiento de bancos y salas de estancia.", color: "#b8a182" },
      { name: "Piedra mate", description: "Pavimento de galerías y porches.", color: "#9b9488" },
    ],
    levels: [
      {
        name: "Nivel público",
        description: "La recepción conecta las áreas de consulta y rehabilitación alrededor de un patio.",
        zones: [
          { name: "Consulta", x: 10, y: 23, width: 27, depth: 51 },
          { name: "Jardín", x: 38, y: 36, width: 24, depth: 34 },
          { name: "Rehabilitación", x: 63, y: 23, width: 26, depth: 51 },
          { name: "Recepción", x: 38, y: 17, width: 24, depth: 18 },
          { name: "Galería", x: 10, y: 75, width: 79, depth: 9 },
        ],
        circulation: [[50, 11], [50, 26], [77, 26], [77, 80], [25, 80], [25, 32]],
      },
      {
        name: "Nivel de apoyo",
        description: "Los espacios de personal y almacenamiento se agrupan junto al acceso de servicio.",
        zones: [
          { name: "Personal", x: 10, y: 49, width: 33, depth: 22 },
          { name: "Apoyo", x: 44, y: 49, width: 45, depth: 22 },
          { name: "Paso de servicio", x: 10, y: 72, width: 79, depth: 9 },
        ],
        circulation: [[92, 76], [25, 76], [25, 57]],
      },
    ],
    modelParts: [
      { position: [0, 0.08, 0], size: [15, 0.16, 10], color: "#a59b87", layer: 0 },
      { position: [0, 0.19, 0], size: [12.6, 0.2, 7.7], color: "#b9a597", layer: 1 },
      { position: [-4.6, 1.25, 0], size: [3.25, 2.05, 7.7], color: "#bf917a", layer: 2 },
      { position: [4.7, 1.25, 0], size: [3.1, 2.05, 7.7], color: "#bf917a", layer: 2 },
      { position: [0, 1.25, -2.8], size: [6.1, 2.05, 1.85], color: "#c4a085", layer: 2 },
      { position: [0, 1.15, 3.15], size: [6.1, 1.7, 0.2], color: "#72827d", layer: 3 },
      { position: [0, 2.35, 3.08], size: [12.95, 0.32, 1.58], color: "#cdb6a7", layer: 4 },
      { position: [-4.6, 2.36, -0.65], size: [3.45, 0.34, 6.4], color: "#cdb6a7", layer: 4 },
      { position: [4.7, 2.36, -0.65], size: [3.3, 0.34, 6.4], color: "#cdb6a7", layer: 4 },
      { position: [0, 0.31, 0.25], size: [4.8, 0.12, 2.7], color: "#767a59", layer: 5 },
    ],
    facts: [
      { label: "Programa", value: "Consulta, acompañamiento y rehabilitación" },
      { label: "Organización", value: "Pabellones alrededor de un patio" },
      { label: "Entorno", value: "Borde periurbano hipotético" },
      { label: "Fase", value: "Estudio conceptual de implantación" },
    ],
    imageAlt: "Complejo asistencial de baja altura con fachadas de terracota clara y un patio",
    interiorAlt: "Galería asistencial con bancos junto a ventanales que miran al jardín",
  },
  {
    slug: "pabellon-del-horizonte",
    title: "Pabellón del Horizonte",
    category: "Equipamientos públicos",
    categoryShort: "Equipamiento público",
    location: "Litoral rocoso",
    year: "2026",
    summary: "Una cubierta cívica para exposiciones y encuentros en el punto donde el sendero alcanza la costa.",
    concept: "Una cubierta de hormigón se apoya entre dos muros y protege una sala abierta al horizonte. El recorrido pasa de un acceso resguardado a una terraza al mar sin escalones entre ambos ámbitos.",
    context: "La implantación imagina un litoral elevado, expuesto al viento y a la salinidad. El pabellón se coloca al borde de una plataforma existente en el escenario. Los huecos principales se orientan para encuadrar el mar y proteger el acceso.",
    process: [
      { title: "Guardar la cota", text: "Alinear el piso público con el sendero e identificar una franja de llegada reparada del viento." },
      { title: "Enmarcar la costa", text: "Elegir dos muros paralelos que definen la sala y abren el frente hacia el horizonte." },
      { title: "Extender el uso público", text: "Prolongar la superficie de la sala hacia una terraza para encuentros al aire libre." },
    ],
    structure: "Dos líneas de apoyo concentran la carga conceptual de una cubierta continua. Los apoyos también alojan los espacios auxiliares y liberan la sala principal.",
    materials: [
      { name: "Hormigón mineral", description: "Cubierta y muros con una textura que acompaña la roca.", color: "#9a978f" },
      { name: "Piedra gris", description: "Pavimento continuo entre la sala y el mirador.", color: "#77766f" },
      { name: "Madera oscura", description: "Paneles interiores en espacios de estancia.", color: "#615143" },
    ],
    levels: [
      {
        name: "Cota del sendero",
        description: "Un porche precede la sala flexible y el mirador. Los apoyos ocupan los extremos.",
        zones: [
          { name: "Porche", x: 28, y: 15, width: 44, depth: 15 },
          { name: "Sala", x: 28, y: 31, width: 44, depth: 33 },
          { name: "Apoyo", x: 14, y: 31, width: 13, depth: 33 },
          { name: "Servicios", x: 73, y: 31, width: 13, depth: 33 },
          { name: "Mirador", x: 14, y: 65, width: 72, depth: 18 },
        ],
        circulation: [[50, 10], [50, 23], [50, 48], [50, 74], [76, 74]],
      },
    ],
    modelParts: [
      { position: [0, 0.11, 0], size: [14, 0.22, 9], color: "#76736b", layer: 0 },
      { position: [0, 0.27, 0.3], size: [12, 0.26, 7.75], color: "#9a978f", layer: 1 },
      { position: [-4.95, 1.5, -0.6], size: [0.75, 2.45, 5.6], color: "#88857e", layer: 2 },
      { position: [4.95, 1.5, -0.6], size: [0.75, 2.45, 5.6], color: "#88857e", layer: 2 },
      { position: [0, 1.5, -3.1], size: [9.3, 2.45, 0.37], color: "#6a6159", layer: 3 },
      { position: [0, 2.8, -0.35], size: [11.85, 0.48, 6.55], color: "#a6a298", layer: 4 },
      { position: [0.55, 0.52, 3.2], size: [4.1, 0.35, 0.66], color: "#8b887e", layer: 5 },
    ],
    facts: [
      { label: "Programa", value: "Sala flexible y mirador" },
      { label: "Escala", value: "Un nivel público" },
      { label: "Entorno", value: "Litoral rocoso hipotético" },
      { label: "Fase", value: "Estudio conceptual" },
    ],
    imageAlt: "Pabellón de hormigón de perfil horizontal situado frente a una costa rocosa",
    interiorAlt: "Sala del pabellón con un hueco amplio hacia la costa",
  },
  {
    slug: "interior-luz",
    title: "Interior Luz",
    category: "Diseño de interiores",
    categoryShort: "Interiorismo",
    location: "Vivienda urbana",
    year: "2026",
    summary: "La luz atraviesa una vivienda profunda mediante particiones abiertas y un núcleo compacto de mobiliario.",
    concept: "Un volumen de madera reúne almacenamiento, cocina e instalaciones. Alrededor de esta pieza, los ámbitos de uso cotidiano se enlazan entre las dos fachadas. Las puertas correderas permiten adaptar la relación entre las estancias durante el día.",
    context: "El estudio parte de una vivienda urbana hipotética con ventanas hacia la calle y hacia un patio de manzana. El eje de mayor profundidad atraviesa zonas con poca luz. La intervención concentra las particiones ciegas en el centro y abre sus bordes para repartir la iluminación.",
    process: [
      { title: "Leer la luz", text: "Relacionar los usos de mañana y tarde con las aberturas de cada fachada." },
      { title: "Concentrar el mobiliario", text: "Agrupar almacenamiento y cocina en una pieza central y liberar el perímetro." },
      { title: "Graduar la separación", text: "Introducir paneles móviles para ajustar el grado de apertura de cada estancia." },
    ],
    structure: "La hipótesis conserva la envolvente y se apoya en elementos interiores ligeros. Los cambios se centran en mobiliario fijo, tabiques y acabados.",
    materials: [
      { name: "Mortero de cal", description: "Revestimiento mineral que matiza la luz sobre los muros.", color: "#ded2bd" },
      { name: "Roble", description: "Pieza de mobiliario, frentes y puertas correderas.", color: "#9b7855" },
      { name: "Lino", description: "Tejidos translúcidos junto al patio.", color: "#c5bbad" },
    ],
    levels: [
      {
        name: "Planta de vivienda",
        description: "Los espacios compartidos conectan ambas fachadas. El núcleo interior reúne almacenamiento, cocina y baño.",
        zones: [
          { name: "Sala", x: 13, y: 18, width: 34, depth: 30 },
          { name: "Comedor", x: 48, y: 18, width: 39, depth: 30 },
          { name: "Núcleo de apoyo", x: 38, y: 49, width: 29, depth: 17 },
          { name: "Dormitorio", x: 13, y: 67, width: 40, depth: 16 },
          { name: "Estudio", x: 54, y: 67, width: 33, depth: 16 },
        ],
        circulation: [[12, 55], [25, 55], [25, 35], [75, 35], [75, 74]],
      },
    ],
    modelParts: [
      { position: [0, 0.08, 0], size: [12, 0.16, 8], color: "#a2937e", layer: 0 },
      { position: [0, 0.2, 0], size: [11.75, 0.14, 7.8], color: "#c4ad8e", layer: 1 },
      { position: [-5.8, 0.85, 0], size: [0.21, 1.4, 7.8], color: "#d8cdbb", layer: 2 },
      { position: [0, 1.12, -3.8], size: [11.7, 1.9, 0.2], color: "#d8cdbb", layer: 2 },
      { position: [5.8, 0.85, -1.5], size: [0.21, 1.4, 4.7], color: "#d8cdbb", layer: 2 },
      { position: [0.7, 1.05, -0.8], size: [4.3, 1.85, 1.75], color: "#947050", layer: 3 },
      { position: [-3.65, 0.45, 1.4], size: [2.75, 0.48, 1.2], color: "#d2c8b7", layer: 4 },
      { position: [2.8, 0.54, 2.05], size: [2.4, 0.72, 1.13], color: "#a28766", layer: 4 },
      { position: [-2.9, 0.46, -2.4], size: [2.5, 0.5, 1.85], color: "#c8b9a6", layer: 4 },
    ],
    facts: [
      { label: "Programa", value: "Reorganización interior de vivienda" },
      { label: "Escala", value: "Una planta" },
      { label: "Entorno", value: "Edificio urbano hipotético" },
      { label: "Fase", value: "Estudio conceptual" },
    ],
    imageAlt: "Salón de una vivienda en tonos cal y roble con luz filtrada",
    interiorAlt: "Detalle interior de acabados de madera y un paso iluminado naturalmente",
  },
  {
    slug: "parque-de-la-lluvia",
    title: "Parque de la Lluvia",
    category: "Urbanismo y paisajismo",
    categoryShort: "Paisajismo",
    location: "Corredor fluvial",
    year: "2026",
    summary: "Un parque lineal que hace visible el agua de lluvia con jardines hundidos, pasarelas y claros de encuentro.",
    concept: "Un sendero accesible conecta plataformas de descanso y jardines de lluvia. Los ámbitos bajos se humedecen en episodios de lluvia, mientras el paseo alto ofrece una vía continua para cruzar el parque.",
    context: "Se imagina una franja entre dos barrios atravesada por un cauce estacional. Los accesos se ubican en calles existentes del escenario y se conectan a través de pasos elevados. El relieve distingue las áreas inundables de los espacios de estancia.",
    process: [
      { title: "Identificar las cotas", text: "Reconocer las depresiones del terreno y enlazarlas en una secuencia de jardines estacionales." },
      { title: "Cruzar el parque", text: "Unir las llegadas del barrio con un sendero continuo y pasarelas sobre las áreas bajas." },
      { title: "Dar lugar a la estancia", text: "Insertar claros de encuentro y zonas de descanso en los tramos más sombreados." },
    ],
    structure: "El estudio combina movimientos de tierra leves, pavimentos permeables y pasos de madera elevados sobre apoyos puntuales. Los umbrales y cambios de cota indican cuándo el suelo cambia de condición.",
    materials: [
      { name: "Grava estabilizada", description: "Superficie permeable de los senderos y plazas.", color: "#b39b77" },
      { name: "Madera", description: "Tableros de pasarelas y plataformas de estancia.", color: "#82664d" },
      { name: "Vegetación ribereña", description: "Plantación adaptada a periodos alternos de humedad y sequía.", color: "#667457" },
    ],
    levels: [
      {
        name: "Cota de paseo",
        description: "El sendero alto enlaza las entradas de los barrios, las áreas de descanso y un puente.",
        zones: [
          { name: "Acceso oeste", x: 9, y: 39, width: 16, depth: 22 },
          { name: "Sendero", x: 26, y: 45, width: 46, depth: 10 },
          { name: "Plaza", x: 73, y: 34, width: 17, depth: 32 },
          { name: "Mirador", x: 43, y: 23, width: 17, depth: 21 },
        ],
        circulation: [[12, 50], [30, 50], [51, 50], [51, 32], [51, 50], [86, 50]],
      },
      {
        name: "Cota inundable",
        description: "Los jardines bajos se articulan con el cauce y permanecen visibles desde las pasarelas.",
        zones: [
          { name: "Jardín de lluvia", x: 15, y: 23, width: 29, depth: 23 },
          { name: "Cauce", x: 29, y: 47, width: 40, depth: 10 },
          { name: "Jardín estacional", x: 54, y: 58, width: 30, depth: 23 },
        ],
        circulation: [[15, 55], [27, 55], [27, 65], [50, 65]],
      },
    ],
    modelParts: [
      { position: [0, 0.08, 0], size: [16, 0.16, 9], color: "#95836a", layer: 0 },
      { position: [-4.4, 0.2, -1.4], size: [6.1, 0.23, 4.2], color: "#747e58", layer: 1 },
      { position: [4.3, 0.21, 1.55], size: [6.1, 0.25, 4.2], color: "#737d58", layer: 1 },
      { position: [0, 0.18, 0.15], size: [10.9, 0.13, 1.45], color: "#758988", layer: 2 },
      { position: [0, 0.55, 0], size: [14.85, 0.22, 0.83], color: "#a78864", layer: 3 },
      { position: [0, 0.55, -1.25], size: [0.86, 0.22, 2.35], color: "#a78864", layer: 3 },
      { position: [0, 0.55, -3], size: [2.2, 0.23, 1.45], color: "#ad8d6b", layer: 4 },
      { position: [6.2, 0.55, 0], size: [2.35, 0.23, 2.1], color: "#ad8d6b", layer: 4 },
      { position: [-4.75, 1.07, -2.8], size: [1.15, 1.48, 1.15], color: "#5d6b4c", layer: 5 },
      { position: [4.6, 0.98, 2.65], size: [1.3, 1.32, 1.3], color: "#5d6b4c", layer: 5 },
    ],
    facts: [
      { label: "Programa", value: "Parque, pasarelas y jardines de lluvia" },
      { label: "Escala", value: "Corredor de conexión barrial" },
      { label: "Entorno", value: "Cauce estacional hipotético" },
      { label: "Fase", value: "Estudio conceptual" },
    ],
    imageAlt: "Parque lineal con senderos elevados sobre jardines de lluvia y vegetación ribereña",
    interiorAlt: "Detalle de una pasarela peatonal entre la vegetación ribereña",
  },
];

export const projects: Project[] = projectStudies.map((study) => ({
  ...study,
  image: `/images/${study.slug}.webp`,
  interior: `/images/${study.slug}-interior.webp`,
}));

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
