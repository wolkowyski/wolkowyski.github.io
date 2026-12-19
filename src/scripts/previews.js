import { escapeHtml } from "./core.js";
import { t } from "./i18n.js";
import { pageData } from "./page-data.js";

/* Project previews: real screenshots (resized when the site is built, src/lib/page-data.ts), and a drawing
   where there is no screenshot (KernelFlow). */
const screenshotPreview = (kind, alt) =>
  '<div class="pv shot-pv" style="background-image:url(' +
  pageData.previews?.[kind] +
  ')" role="img" aria-label="' +
  escapeHtml(alt) +
  '"></div>';
export const PREVIEWS = {
  numa: screenshotPreview(
    "numa",
    t("Captura real de Monitor NUMA: el resumen con la RAM y la CPU de cada nodo, y el nodo 1 de solo memoria."),
  ),
  tab: screenshotPreview("tab", t("Captura real de la documentación Swagger de CompetitorWatch API.")),
  ld: screenshotPreview(
    "ld",
    t("Captura real de Light designer: la escena Warm Reading lista, con la tira encendida en ámbar."),
  ),
  gan:
    '<div class="pv pv-gan">' +
    [
      [0, 22],
      [22, 18],
      [40, 34],
      [74, 20],
    ]
      .map((b, i) => "<div><span>P" + (i + 1) + '</span><p style="--a:' + b[0] + "%;--w:" + b[1] + '%"></p></div>')
      .join("") +
    "<small>" +
    t("Esquema de cómo se reparte la CPU entre procesos") +
    "</small></div>",
};
