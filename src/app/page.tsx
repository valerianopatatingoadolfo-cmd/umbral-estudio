import Image from "next/image";
import Observatorio from "@/components/observatorio/Observatorio";
import Catalog from "@/components/Catalog";
import { categories, projects } from "@/lib/projects";
import { contactEmail, whatsappUrl } from "@/lib/contact";

const services = [
  { title: "Arquitectura", text: "Estudio del lugar, definición del programa, anteproyecto y desarrollo del proyecto arquitectónico." },
  { title: "Interiores y materialidad", text: "Distribución, iluminación, acabados y piezas a medida para espacios domésticos y colectivos." },
  { title: "Urbanismo y paisaje", text: "Estrategias para el espacio público, recorridos de proximidad y gestión del agua a través del paisaje." },
  { title: "Visualización arquitectónica", text: "Maquetas digitales, diagramas y renders para comparar propuestas y comunicar decisiones de diseño." },
];

export default function Home() {
  return (
    <main id="contenido" className="home">
      <Observatorio />
      <section className="studio-section" id="observatorio" aria-labelledby="observatorio-concepto">
        <div className="studio-image"><Image src="/images/observatorio-interior.webp" alt="Galería curva del observatorio conceptual, con ventanales abiertos al paisaje atlántico" fill sizes="(max-width: 720px) 100vw, 55vw" /></div>
        <div className="studio-copy">
          <p className="eyebrow section-label">Observatorio de Mareas</p>
          <h2 className="section-title" id="observatorio-concepto">Mirar<br /> <i>el mar.</i></h2>
          <p>Dos alas se curvan alrededor de un patio abierto a la costa. El recorrido empieza frente al oleaje y termina bajo una cubierta desde la que se puede seguir la línea del horizonte.</p>
          <a className="button-line" href="#proyectos">Explorar el portafolio</a>
        </div>
      </section>
      <section className="page-section l-gutter" id="proyectos" aria-labelledby="proyectos-titulo">
        <p className="eyebrow section-label">Portafolio conceptual</p>
        <div className="section-heading">
          <h2 className="section-title" id="proyectos-titulo">Obra <i>explorada.</i></h2>
          <p>Seis estudios de arquitectura, interiores y paisaje. Explora cómo las decisiones de diseño toman forma en cada propuesta.</p>
        </div>
        <Catalog projects={projects} categories={categories} />
      </section>
      <section className="studio-section" id="estudio" aria-labelledby="estudio-titulo">
        <div className="studio-image"><Image src="/images/casa-umbral-interior.webp" alt="Vista conceptual desde una estancia de piedra hacia el patio ajardinado de Casa Umbral" fill sizes="(max-width: 720px) 100vw, 55vw" /></div>
        <div className="studio-copy">
          <p className="eyebrow section-label">El estudio</p>
          <h2 className="section-title" id="estudio-titulo">El lugar como<br /> <i>punto de partida.</i></h2>
          <p>Trabajamos a partir de lo que ya existe: la topografía, la luz y la forma en que se usa cada lugar. A partir de ahí, el dibujo y la maqueta nos ayudan a decidir qué abrir, qué proteger y qué conservar.</p>
          <a className="button-line" href="#servicios">Conocer los servicios</a>
        </div>
      </section>
      <section className="page-section l-gutter" id="servicios" aria-labelledby="servicios-titulo">
        <p className="eyebrow section-label">Servicios profesionales</p>
        <div className="section-heading">
          <h2 className="section-title" id="servicios-titulo">Del estudio<br /> <i>al espacio.</i></h2>
          <p>Áreas de trabajo para explorar un terreno, transformar un interior o definir un espacio colectivo.</p>
        </div>
        <div className="service-grid">
          {services.map(({ title, text }) => <article key={title}><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>
      <section className="page-section contact-section l-gutter" id="contacto" aria-labelledby="contacto-titulo">
        <div>
          <p className="eyebrow section-label">Contacto</p>
          <h2 className="section-title" id="contacto-titulo">Cada proyecto<br /> <i>empieza aquí.</i></h2>
        </div>
        <div className="contact-copy">
          <p>Cuéntanos dónde está tu proyecto, qué quieres resolver y en qué etapa se encuentra.</p>
          <a href={`mailto:${contactEmail}`}>{contactEmail}</a>
          <a className="button-line" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Abrir WhatsApp</a>
          <small>Datos de contacto de demostración. WhatsApp abre un selector de destinatario con un mensaje preparado.</small>
        </div>
      </section>
    </main>
  );
}
