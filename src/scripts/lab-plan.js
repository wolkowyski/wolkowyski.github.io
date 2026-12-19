import { esc } from "./core.js";
import { t } from "./i18n.js";

/* ================= LABORATORIO: the rooms and their plans ================= */
export const LABS = [
  {
    id: "12",
    name: "Lab 1-2",
    b: [641, 394, 584, 423],
    rows: ["XX XXX XXX XX", "XX XXX XXX XX", "XX XXX XXX XX", "   XXXmXXX   "],
  },
  { id: "3", name: "Lab 3", b: [941, 0, 284, 299], rows: ["XX", "XX", " ", "XX", "XX", "XX"] },
  { id: "4", name: "Lab 4", b: [1230, 0, 276, 388], rows: ["XX XXX", "XX XXX", "XX XXX", "XX XXX", "   X  "] },
  {
    id: "56",
    name: "Lab 5-6",
    b: [0, 192, 417, 461],
    seq: true,
    rows: ["XXXX XXX", "XXXXX XX", "=", "XXXX XXX", "XXXX XXX"],
  },
  { id: "vc", name: "Aula VC", b: [1230, 394, 276, 423], rows: ["X    ", "XX XX", "XX XX", "XX XX", "XX   "] },
];
export const LOTH = [
  [0, 0, 419, 187],
  [0, 658, 206, 159],
  [211, 658, 206, 129],
  [641, 0, 291, 299],
];
LABS.forEach((r) => {
  r.n = r.rows.join("").split("X").length - 1;
});
export const MAXC = Math.max(...LABS.map((r) => Math.max(...r.rows.map((q) => q.length))));
/* dibuja el mapa general: salas, otros espacios rayados y un punto por puesto */
export function labSVG(uid, labels) {
  let k = 0;
  const pcs = LABS.map((r) => {
    const [x, y, w, h] = r.b,
      rows = r.rows,
      cols = Math.max(...rows.map((q) => q.length)),
      top = labels ? h * 0.34 : Math.max(h * 0.18, 62);
    const cs = Math.min((w * 0.84) / cols, (h - top - h * 0.1) / rows.length),
      ox = x + (w - cs * cols) / 2,
      oy = y + top + (h - top - h * 0.06 - cs * rows.length) / 2;
    return rows
      .map((q, ri) =>
        [...q]
          .map((ch, ci) =>
            ch === "X"
              ? '<rect class="pc" style="--k:' +
                k++ +
                '" x="' +
                (ox + ci * cs + cs * 0.14).toFixed(1) +
                '" y="' +
                (oy + ri * cs + cs * 0.14).toFixed(1) +
                '" width="' +
                (cs * 0.72).toFixed(1) +
                '" height="' +
                (cs * 0.72).toFixed(1) +
                '" rx="' +
                (cs * 0.12).toFixed(1) +
                '"/>'
              : "",
          )
          .join(""),
      )
      .join("");
  }).join("");
  return (
    '<svg class="lqsvg" viewBox="0 0 1506 817" aria-hidden="true"><defs><pattern id="' +
    uid +
    '" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" style="fill:var(--c-bg)"/><line x1="0" y1="0" x2="0" y2="14" style="stroke:var(--c-rule)" stroke-width="3"/></pattern></defs>' +
    LOTH.map(
      (o) =>
        '<rect class="ot" style="fill:url(#' +
        uid +
        ')" x="' +
        o[0] +
        '" y="' +
        o[1] +
        '" width="' +
        o[2] +
        '" height="' +
        o[3] +
        '" rx="6"/>',
    ).join("") +
    '<path class="hall" d="M530 10V807"/>' +
    LABS.map(
      (r) =>
        '<rect class="rm" x="' +
        (r.b[0] + 2) +
        '" y="' +
        (r.b[1] + 2) +
        '" width="' +
        (r.b[2] - 4) +
        '" height="' +
        (r.b[3] - 4) +
        '" rx="6"/>' +
        (labels ? "" : '<text x="' + (r.b[0] + 18) + '" y="' + (r.b[1] + 44) + '">' + esc(t(r.name)) + "</text>"),
    ).join("") +
    pcs +
    "</svg>"
  );
}
