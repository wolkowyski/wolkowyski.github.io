// The sitemap: every page in both languages, each pointing to its other-language copy.
import type { APIRoute } from "astro";
import { lastCommit } from "../lib/updated";

const PAGES = ["", "sobre-mi/", "proyectos/", "contacto/", "flyrank/", "facultad/", "laboratorio/"];

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL;
  const url = (path: string) => new URL(base + path, site).href;
  const day = lastCommit().toISOString().slice(0, 10);
  const entries = PAGES.flatMap((page) =>
    [page, "en/" + page].map(
      (path) =>
        ` <url><loc>${url(path)}</loc><lastmod>${day}</lastmod>` +
        `<xhtml:link rel="alternate" hreflang="es" href="${url(page)}"/><xhtml:link rel="alternate" hreflang="en" href="${url("en/" + page)}"/></url>`,
    ),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
