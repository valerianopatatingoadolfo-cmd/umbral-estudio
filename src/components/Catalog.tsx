"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Project, ProjectCategory } from "@/lib/projects";

export default function Catalog({ projects, categories }: { projects: Project[]; categories: readonly ProjectCategory[] }) {
  const [filter, setFilter] = useState<ProjectCategory | null>(null);
  const visible = filter ? projects.filter((project) => project.category === filter) : projects;

  return (
    <>
      <div className="catalog-controls">
        <div className="catalog-filters" role="group" aria-label="Filtrar por categoría">
          <button type="button" aria-pressed={filter === null} onClick={() => setFilter(null)}>Todos</button>
          {categories.map((category) => (
            <button key={category} type="button" aria-pressed={category === filter} onClick={() => setFilter(category)}>{category}</button>
          ))}
        </div>
        <p className="catalog-count" role="status">{visible.length} {visible.length === 1 ? "proyecto" : "proyectos"}</p>
      </div>
      <div className="catalog-grid" key={filter ?? "all"}>
        {visible.map((project) => (
          <article className="project-card" key={project.slug}>
            <Link href={`/proyectos/${project.slug}/`} className="project-link">
              <div className="project-image relative overflow-hidden">
                <Image src={project.image} alt={project.imageAlt} fill sizes="(max-width: 720px) 100vw, 56vw" />
                <span className="project-action" aria-hidden="true">Ver proyecto <span>+</span></span>
              </div>
              <div className="project-meta">
                <div><h3>{project.title}</h3><p>{project.category}</p></div>
                <span className="project-plus" aria-hidden="true">+</span>
              </div>
            </Link>
          </article>
        ))}
      </div>
    </>
  );
}
