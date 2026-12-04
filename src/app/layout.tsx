import type { Metadata } from "next";
import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { whatsappUrl } from "@/lib/contact";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const title = "Umbral Estudio — Arquitectura y territorio";
const description = "Explora el Observatorio de Mareas en 3D y los estudios conceptuales de arquitectura, interiores y paisaje de Umbral Estudio.";
const shareImage = { url: "/images/observatorio-social.jpg", width: 1200, height: 630, alt: "Render conceptual del Observatorio de Mareas junto al océano" };

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: { default: title, template: "%s — Umbral Estudio" },
  description,
  alternates: { canonical: "/" },
  openGraph: {
    siteName: "Umbral Estudio",
    type: "website",
    url: "/",
    title,
    description,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>
        <a className="skip-link" href="#contenido">Saltar al contenido</a>
        <SiteHeader />
        {children}
        <footer className="site-footer">
          <Link className="wordmark" href="/" aria-label="Umbral Estudio, inicio"><span className="brand-mark" aria-hidden="true" /> Umbral <span className="wordmark-secondary">Estudio</span></Link>
          <p>Portafolio conceptual · Umbral Estudio</p>
        </footer>
        <a className="floating-contact" href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="Abrir WhatsApp en otra pestaña">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 11.7a9 9 0 0 1-13.2 7.9L3 21l1.3-4.8A9 9 0 1 1 21 11.7Z" />
            <path d="M8.4 8c-.7 0-1.2.8-1.2 1.5 0 2.3 3.3 5.5 5.8 6.3 1.5.4 2.7-.1 3-1.3l-2.4-1.3-.9.9c-1.1-.4-2.6-1.8-3-3l.7-.9L9.4 8Z" />
          </svg>
        </a>
      </body>
    </html>
  );
}
