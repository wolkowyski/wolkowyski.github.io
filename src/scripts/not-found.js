// The 404 page: picks its language and draws four nodes around the hole of the missing one.
import { $, RM, RMQ } from "./core.js";
import { TOPO } from "./topo.js";
import "./theme.js";

// The language: an address under /en/, else the saved choice, else the browser's first language.
const BASE = import.meta.env.BASE_URL;
let saved = null;
try {
  saved = localStorage.getItem("lang");
} catch (e) {
  /* storage blocked */
}
const en =
  location.pathname.startsWith(BASE + "en/") ||
  saved === "en" ||
  (saved !== "es" && !/^es\b/i.test((navigator.languages || [navigator.language])[0] || ""));
if (en) {
  document.documentElement.lang = "en";
  // theme.js drew its button before the language was known.
  for (const b of document.querySelectorAll(".thb")) b.setAttribute("aria-label", "Dark mode");
  for (const el of document.querySelectorAll("[data-en]")) el.textContent = el.dataset.en;
  for (const el of document.querySelectorAll("*"))
    for (const a of [...el.attributes]) if (a.name.startsWith("data-en-")) el.setAttribute(a.name.slice(8), a.value);
  for (const a of document.querySelectorAll("a[href]")) {
    const h = a.getAttribute("href");
    if (h.startsWith(BASE) && !h.startsWith(BASE + "en/")) a.setAttribute("href", BASE + "en/" + h.slice(BASE.length));
  }
}
const sw = $("[data-lang-switch]");
sw.textContent = en ? "ES" : "EN";
sw.lang = en ? "es" : "en";
sw.setAttribute("aria-label", en ? "ES, ver esta página en español" : "EN, read this page in English");
sw.addEventListener("click", () => {
  try {
    localStorage.setItem("lang", en ? "es" : "en");
  } catch (e) {
    /* the choice lasts for this visit only */
  }
  location.reload();
});

TOPO($("#nftopo"), ["#6b8fff", "#db6659", "#c285eb"], 2.2);
const N = [
  [110, 90, "#6b8fff"],
  [330, 70, "#db6659"],
  [90, 300, "#c285eb"],
  [230, 210, "#a3c75c"],
];
const H = [380, 300];
const links = $("#nflinks"),
  nodes = $("#nfnodes"),
  hole = $("#nfhole"),
  txt = $("#nftext");
const PAIRS = [
  [0, 1],
  [0, 3],
  [1, 3],
  [2, 3],
  [0, 2],
];
nodes.innerHTML = N.map(
  (n, i) =>
    '<circle class="nd" r="13" fill="' +
    n[2] +
    '" style="--d:' +
    i * -0.8 +
    "s;filter:drop-shadow(0 0 10px " +
    n[2] +
    ')"/>',
).join("");
links.innerHTML = PAIRS.map(() => '<path class="lk"/>').join("") + N.map(() => '<path class="lost"/>').join("");
const cs = nodes.querySelectorAll("circle"),
  ps = links.querySelectorAll("path");
let raf = 0,
  on = true;
function draw(t) {
  raf = 0;
  const s = RM() ? 0 : t / 1000;
  const P = N.map((n, i) => [n[0] + 14 * Math.sin(s * 0.5 + i * 1.7), n[1] + 11 * Math.cos(s * 0.42 + i * 2.3)]);
  const h = [H[0] + 9 * Math.sin(s * 0.33), H[1] + 9 * Math.cos(s * 0.29)];
  P.forEach((p, i) => {
    cs[i].setAttribute("cx", p[0].toFixed(1));
    cs[i].setAttribute("cy", p[1].toFixed(1));
  });
  const q = (a, b, k) => {
    const mx = (a[0] + b[0]) / 2 + 18 * Math.sin(s * 0.6 + k),
      my = (a[1] + b[1]) / 2 + 18 * Math.cos(s * 0.5 + k);
    return (
      "M" +
      a[0].toFixed(1) +
      " " +
      a[1].toFixed(1) +
      "Q" +
      mx.toFixed(1) +
      " " +
      my.toFixed(1) +
      " " +
      b[0].toFixed(1) +
      " " +
      b[1].toFixed(1)
    );
  };
  PAIRS.forEach((pr, k) => ps[k].setAttribute("d", q(P[pr[0]], P[pr[1]], k)));
  P.forEach((p, i) => ps[PAIRS.length + i].setAttribute("d", q(p, h, i + 7)));
  hole.setAttribute("cx", h[0].toFixed(1));
  hole.setAttribute("cy", h[1].toFixed(1));
  txt.setAttribute("x", h[0].toFixed(1));
  txt.setAttribute("y", (h[1] + 12).toFixed(1));
  if (on && !RM() && !document.hidden) raf = requestAnimationFrame(draw);
}
const kick = () => {
  if (!raf) raf = requestAnimationFrame(draw);
};
document.addEventListener("visibilitychange", kick);
RMQ.addEventListener("change", kick);
kick();
