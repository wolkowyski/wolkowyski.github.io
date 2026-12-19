import { esc } from "./core.js";
import { t, lang } from "./i18n.js";

/* Project previews: real screenshots, and a drawing where there is no screenshot (KernelFlow). */
const shot = (k, alt) => '<div class="pv shot-pv shot-' + k + '" role="img" aria-label="' + esc(alt) + '"></div>';
export const pv = {
  numa: shot(
    "numa-" + (lang === "en" ? "en" : "es"),
    t("Captura real de Monitor NUMA: el resumen con la RAM y la CPU de cada nodo, y el nodo 1 de solo memoria."),
  ),
  tab: shot("tab", t("Captura real de la documentación Swagger de CompetitorWatch API.")),
  cal: shot("cal", t("Captura real de Cursada: la semana de estudio armada con las materias de ejemplo.")),
  ld: shot("ld", t("Captura real de Light designer: la escena Warm Reading lista, con la tira encendida en ámbar.")),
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
