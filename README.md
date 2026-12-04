# Umbral Estudio

Portafolio conceptual en español desarrollado con Next.js App Router, TypeScript, Tailwind CSS, GSAP ScrollTrigger y Three.js. La portada del Observatorio de Mareas mueve una cámara por una escena de Three.js al desplazarse. Los modelos de las fichas se cargan al abrir cada visor. La portada ofrece escenas ilustradas cuando el navegador no dispone de WebGL o cuando está activado el movimiento reducido.

## Ejecutar y comprobar

Usa Node.js 22 o posterior. Desde esta carpeta:

```sh
npm ci
npm run dev
```

Abre http://localhost:3000 en un navegador. Para comprobar y previsualizar la versión estática:

```sh
npm run typecheck
npm run build
npm run preview
```

Detén el servidor de desarrollo antes de iniciar la vista previa si ambos usan el puerto 3000. Si solo quieres ver una copia ya compilada, conserva la carpeta `out/` junto a `scripts/` y ejecuta `node scripts/serve.mjs`.

## Editar

- Los seis estudios están en `src/lib/projects.ts`. Añade un registro con un slug único, una categoría, textos, hechos conceptuales, esquemas y piezas del modelo. Cada registro se incorpora al catálogo y genera una página independiente durante la compilación.
- Las imágenes WebP están en `public/images/`. Sustituye las rutas, textos alternativos y leyendas de cada proyecto al incorporar material propio. Las dos imágenes del observatorio están en `public/images/observatorio*.webp`. Edita la cámara en `src/components/observatorio/film.ts`, las escenas en `journey.ts` y la geometría del observatorio en `architecture.ts`.
- Los materiales del observatorio se generan en Three.js. El cielo y la iluminación de entorno se definen en `sunset.ts`, el oleaje en `coastal-materials.ts` y el relieve del promontorio en `coast-detail.ts`.
- Actualiza `src/lib/contact.ts` con tu correo y el número de WhatsApp en formato internacional, solo dígitos. Después actualiza el aviso de demostración de la sección de contacto en `src/app/page.tsx`.
- El campo opcional `virtualTour` habilita un enlace al recorrido correspondiente. Inclúyelo cuando dispongas de un recurso real, accesible y autorizado.
- Sustituye los esquemas y modelos conceptuales por archivos verificados antes de presentar material de un proyecto real. Los renders se generaron para esta demostración y los diagramas carecen de escala y validez constructiva.

## Publicar

Ejecuta `npm ci` y `npm run build` en el servicio de alojamiento. Configura `out` como directorio público con soporte de URL de directorio (por ejemplo, `/proyectos/casa-umbral/` sirve su `index.html`). El alojamiento final solo necesita servir archivos estáticos. En un entorno con puerto configurado, puedes servir la exportación para una revisión temporal con `BIND_HOST=0.0.0.0 npm run preview`.

### GitHub y Vercel

1. Descomprime el paquete de código. Crea un repositorio vacío en tu cuenta personal de GitHub. Puedes dejar el repositorio privado si solo quieres compartir el sitio web.
2. Sube el contenido de la carpeta `umbral-estudio` a la raíz del repositorio. `package.json`, `package-lock.json` y `vercel.json` deben quedar en el primer nivel. El repositorio no necesita `node_modules/`, `.next/` ni `out/`.
3. En Vercel, abre **Add New → Project**, conecta GitHub y elige **Import** junto al repositorio. Para una muestra personal y no comercial, selecciona tu cuenta personal en el plan Hobby.
4. Conserva la raíz del repositorio como **Root Directory**. `vercel.json` configura **Other**, `npm ci`, `npm run build` y el directorio estático `out`. Pulsa **Deploy**. Comparte el dominio de producción del proyecto, que aparece en **Domains**.
5. Si usas un dominio propio, define `SITE_URL` en las variables de producción con su URL HTTPS y vuelve a desplegar. Cuando está disponible, `VERCEL_PROJECT_PRODUCTION_URL` resuelve el dominio de Vercel automáticamente. Si el sitio usa otro alojamiento, define `SITE_URL` antes de la compilación para que las URL canónicas, el sitemap y los enlaces sociales apunten a ese alojamiento.
6. Comprueba la portada, una página de proyecto, `/sitemap.xml` y `/robots.txt` en una ventana privada. Puedes enviar el sitemap a Google Search Console tras verificar tu dominio. `robots.txt` permite el rastreo. Google decide cuándo y qué páginas indexa.

Documentación de [Vercel para GitHub](https://vercel.com/docs/git/vercel-for-github) y del [plan Hobby](https://vercel.com/docs/plans/hobby).
