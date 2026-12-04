"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export const sections = [
  { id: "proyectos", label: "Proyectos" },
  { id: "estudio", label: "Estudio" },
  { id: "servicios", label: "Servicios" },
  { id: "contacto", label: "Contacto" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const progress = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const update = () => {
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      progress.current?.style.setProperty("--progress", String(distance > 0 ? Math.min(1, window.scrollY / distance) : 0));
    };
    const resize = new ResizeObserver(update);
    resize.observe(document.body);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      resize.disconnect();
    };
  }, [pathname]);

  return (
    <header className="site-header" onKeyDown={(event) => { if (event.key === "Escape") setOpen(false); }}>
      <div className="site-header-inner">
        <Link href="/" className="wordmark" aria-label="Umbral Estudio, inicio" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true" />
          Umbral<span className="wordmark-secondary">Estudio</span>
        </Link>
        <button className="menu-toggle" type="button" aria-expanded={open} aria-controls="principal" onClick={() => setOpen(!open)}>
          {open ? "Cerrar" : "Menú"}
        </button>
        <nav id="principal" className={open ? "site-nav is-open" : "site-nav"} aria-label="Navegación principal">
          {sections.map(({ id, label }) => (
            <Link key={id} href={`/#${id}`} onClick={() => setOpen(false)}>{label}</Link>
          ))}
        </nav>
      </div>
      <div className="page-progress" ref={progress} aria-hidden="true" />
    </header>
  );
}
