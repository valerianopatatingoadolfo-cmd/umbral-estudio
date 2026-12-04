import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProjectDrawings from "../../../components/ProjectDrawings";
import ProjectModel from "../../../components/ProjectModel";
import { getProject, projects } from "../../../lib/projects";
import styles from "./project.module.css";

type ProjectRoute = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: ProjectRoute): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project) return {};

  const url = `/proyectos/${project.slug}/`;
  const title = `${project.title} — Umbral Estudio`;
  const description = `Estudio conceptual. ${project.summary}`;
  const images = [{ url: project.image, alt: project.imageAlt }];

  return {
    title: project.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      siteName: "Umbral Estudio",
      type: "website",
      url,
      title,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images,
    },
  };
}

export default async function ProjectPage({ params }: ProjectRoute) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  const nextProject = projects[(projects.indexOf(project) + 1) % projects.length];

  return (
    <main id="contenido" className={styles.project}>
      <section className={styles.hero} aria-labelledby="project-title">
        <img src={project.image} alt={project.imageAlt} fetchPriority="high" decoding="async" />
        <div className={styles.heroContent}>
          <Link href="/#proyectos" className={styles.back}>Todos los proyectos</Link>
          <p className={styles.tag}>{project.category} <span aria-hidden="true">/</span> Proyecto conceptual</p>
          <h1 id="project-title">{project.title}</h1>
        </div>
      </section>

      <nav className={styles.sectionNav} aria-label="Secciones del proyecto">
        <a href="#concepto">Concepto</a>
        <a href="#proceso">Proceso</a>
        <a href="#esquemas">Esquemas</a>
        <a href="#modelo">Modelo 3D</a>
        <a href="#galeria">Imágenes</a>
      </nav>

      <section className={styles.section} id="concepto">
        <div className={styles.intro}>
          <div>
            <p className={styles.tag}>Concepto arquitectónico</p>
            <h2>{project.summary}</h2>
            <p className={styles.bodyText}>{project.concept}</p>
          </div>
          <dl className={styles.facts} aria-label="Ficha del proyecto">
            <div><dt>Ubicación de referencia</dt><dd>{project.location}</dd></div>
            <div><dt>Año del estudio</dt><dd>{project.year}</dd></div>
            {project.facts.map(({ label, value }) => (
              <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
            ))}
          </dl>
        </div>
        <div className={styles.analysis}>
          <h3>Entorno e implantación</h3>
          <p>{project.context}</p>
        </div>
      </section>

      <section className={styles.section} id="proceso">
        <h2>Proceso de diseño</h2>
        <ol className={styles.process}>
          {project.process.map(({ title, text }) => (
            <li key={title}><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ol>
        <div className={styles.analysis}>
          <h3>Estructura y construcción</h3>
          <p>{project.structure}</p>
        </div>
        <div className={styles.analysis}>
          <h3>Materialidad</h3>
          <ul className={styles.materials}>
            {project.materials.map(({ name, description, color }) => (
              <li key={name}>
                <span style={{ backgroundColor: color }} aria-hidden="true" />
                <div><h4>{name}</h4><p>{description}</p></div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section} id="esquemas">
        <h2>Lecturas del proyecto</h2>
        <p className={styles.bodyText}>Explora niveles, cortes, elevaciones, usos y recorridos en esquemas de demostración sin escala ni validez constructiva.</p>
        <ProjectDrawings project={project} />
      </section>

      <section className={styles.section} id="modelo">
        <h2>Evolución volumétrica</h2>
        <ProjectModel project={project} />
        {project.virtualTour && (
          <a className={styles.visit} href={project.virtualTour.href}>{project.virtualTour.label}</a>
        )}
      </section>

      <section className={styles.section} id="galeria">
        <h2>Visualizaciones</h2>
        <p className={styles.bodyText}>Renders de demostración del estudio conceptual.</p>
        <div className={styles.gallery}>
          <figure>
            <img src={project.image} alt={project.imageAlt} loading="lazy" decoding="async" />
            <figcaption>Vista general</figcaption>
          </figure>
          <figure>
            <img src={project.interior} alt={project.interiorAlt} loading="lazy" decoding="async" />
            <figcaption>Vista de detalle</figcaption>
          </figure>
        </div>
      </section>

      <div className={styles.next}>
        <Link href="/#proyectos">Volver al catálogo</Link>
        <Link href={`/proyectos/${nextProject.slug}/`}>
          <span className={styles.tag}>Siguiente proyecto</span>
          <span>{nextProject.title}</span>
        </Link>
      </div>
    </main>
  );
}
