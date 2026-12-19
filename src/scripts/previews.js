import { escapeHtml } from "./core.js";
import { t, lang } from "./i18n.js";

/* Project previews: real screenshots, and a drawing where there is no screenshot (KernelFlow). */
const screenshotPreview = (k, alt) =>
  '<div class="pv shot-pv shot-' + k + '" role="img" aria-label="' + escapeHtml(alt) + '"></div>';
export const PREVIEWS = {
  numa: screenshotPreview(
    "numa-" + (lang === "en" ? "en" : "es"),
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
