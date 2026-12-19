import { escapeHtml } from "./core.js";
import { pageData } from "./page-data.js";

/* ================= LABORATORIO: the rooms and their plans (src/data/labs.json) ================= */
export const LABS = (pageData.labs ?? []).map((lab) => ({
  ...lab,
  computers: lab.rows.join("").split("X").length - 1,
}));
/* the other spaces on the floor, drawn hatched: x, y, width and height in the plan's 1506 x 817 units */
export const OTHER_SPACES = [
  [0, 0, 419, 187],
  [0, 658, 206, 159],
  [211, 658, 206, 129],
  [641, 0, 291, 299],
];
export const MAX_COLUMNS = Math.max(...LABS.map((r) => Math.max(...r.rows.map((q) => q.length))));
/* dibuja el mapa general: salas, otros espacios rayados y un punto por puesto */
export function labPlanSvg(patternId, withLabels) {
  let k = 0;
  const computerRects = LABS.map((r) => {
    const { x, y, width: w, height: h } = r.bounds,
      rows = r.rows,
      cols = Math.max(...rows.map((q) => q.length)),
      top = withLabels ? h * 0.34 : Math.max(h * 0.18, 62);
    const cellSize = Math.min((w * 0.84) / cols, (h - top - h * 0.1) / rows.length),
      ox = x + (w - cellSize * cols) / 2,
      oy = y + top + (h - top - h * 0.06 - cellSize * rows.length) / 2;
    return rows
      .map((q, ri) =>
        [...q]
          .map((ch, ci) =>
            ch === "X"
              ? '<rect class="pc" style="--k:' +
                k++ +
                '" x="' +
                (ox + ci * cellSize + cellSize * 0.14).toFixed(1) +
                '" y="' +
                (oy + ri * cellSize + cellSize * 0.14).toFixed(1) +
                '" width="' +
                (cellSize * 0.72).toFixed(1) +
                '" height="' +
                (cellSize * 0.72).toFixed(1) +
                '" rx="' +
                (cellSize * 0.12).toFixed(1) +
                '"/>'
              : "",
          )
          .join(""),
      )
      .join("");
  }).join("");
  return (
    '<svg class="lqsvg" viewBox="0 0 1506 817" aria-hidden="true"><defs><pattern id="' +
    patternId +
    '" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" style="fill:var(--c-bg)"/><line x1="0" y1="0" x2="0" y2="14" style="stroke:var(--c-rule)" stroke-width="3"/></pattern></defs>' +
    OTHER_SPACES.map(
      (o) =>
        '<rect class="ot" style="fill:url(#' +
        patternId +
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
        (r.bounds.x + 2) +
        '" y="' +
        (r.bounds.y + 2) +
        '" width="' +
        (r.bounds.width - 4) +
        '" height="' +
        (r.bounds.height - 4) +
        '" rx="6"/>' +
        (withLabels
          ? ""
          : '<text x="' + (r.bounds.x + 18) + '" y="' + (r.bounds.y + 44) + '">' + escapeHtml(r.name) + "</text>"),
    ).join("") +
    computerRects +
    "</svg>"
  );
}
