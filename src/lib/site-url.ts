function parseOrigin(value: string | undefined) {
  const input = value?.trim();
  if (!input) return undefined;

  try {
    const url = new URL(input.includes("://") ? input : `https://${input}`);
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) {
      return url.origin;
    }
  } catch {
    return undefined;
  }
}

export const siteUrl = new URL(
  parseOrigin(process.env.SITE_URL) ??
  parseOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL) ??
  "https://umbral-estudio-arquitectura.neonplatypus16.chatgpt.site",
);
