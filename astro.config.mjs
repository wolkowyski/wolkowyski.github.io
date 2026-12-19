// @ts-check
import { defineConfig } from "astro/config";

// GitHub Pages: SITE and BASE come from the deploy workflow (actions/configure-pages), so the same
// code publishes https://wolkowyski.github.io/ and a project site such as /portafolio-nuevo/.
const site = process.env.SITE || "https://wolkowyski.github.io";
const base = process.env.BASE || "/";

export default defineConfig({
  site,
  base,
  trailingSlash: "always",
  build: { format: "directory" },
  // The markup keeps its whitespace, so the pages render exactly as the hand-written ones did.
  compressHTML: false,
});
