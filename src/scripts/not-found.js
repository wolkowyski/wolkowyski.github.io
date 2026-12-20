// The 404 page: picks its language and draws four nodes around the hole of the missing one.
import { $, prefersReducedMotion, reducedMotionQuery } from "./core.js";
import { drawTopography } from "./topo.js";
import "./theme.js";

// The language: an address under /en/, else the saved choice, else the browser's first language.
const BASE = import.meta.env.BASE_URL;
let saved = null;
try {
  saved = localStorage.getItem("lang");
} catch (e) {
  /* storage blocked */
}
const isEnglish =
  location.pathname.startsWith(BASE + "en/") ||
  saved === "en" ||
  (saved !== "es" && !/^es\b/i.test((navigator.languages || [navigator.language])[0] || ""));
if (isEnglish) {
  document.documentElement.lang = "en";
  // theme.js drew its button before the language was known.
  for (const b of document.querySelectorAll(".thb")) b.setAttribute("aria-label", "Dark mode");
  for (const el of document.querySelectorAll("[data-en]")) el.textContent = el.dataset.en;
  for (const el of document.querySelectorAll("*"))
    for (const a of [...el.attributes]) if (a.name.startsWith("data-en-")) el.setAttribute(a.name.slice(8), a.value);
  // Pages have an English copy under /en/; files such as the CV exist once.
  for (const a of document.querySelectorAll("a[href]")) {
    const h = a.getAttribute("href");
    if (h.startsWith(BASE) && !h.startsWith(BASE + "en/") && !/\.[a-z0-9]+$/i.test(h.split(/[?#]/)[0]))
      a.setAttribute("href", BASE + "en/" + h.slice(BASE.length));
  }
}
const langSwitch = $("[data-lang-switch]");
langSwitch.textContent = isEnglish ? "ES" : "EN";
langSwitch.lang = isEnglish ? "es" : "en";
langSwitch.setAttribute("aria-label", isEnglish ? "ES, ver esta página en español" : "EN, read this page in English");
langSwitch.addEventListener("click", () => {
  try {
    localStorage.setItem("lang", isEnglish ? "es" : "en");
  } catch (e) {
    /* the choice lasts for this visit only */
  }
  location.reload();
});

drawTopography($("#nftopo"), ["#6b8fff", "#db6659", "#c285eb"], 2.2);
const NODE_POINTS = [
  [110, 90, "#6b8fff"],
  [330, 70, "#db6659"],
  [90, 300, "#c285eb"],
  [230, 210, "#a3c75c"],
];
const HOLE = [380, 300];
const links = $("#nflinks"),
  nodes = $("#nfnodes"),
  hole = $("#nfhole"),
  caption = $("#nftext");
const PAIRS = [
  [0, 1],
  [0, 3],
  [1, 3],
  [2, 3],
  [0, 2],
];
nodes.innerHTML = NODE_POINTS.map(
  (n, i) =>
    '<circle class="nd" r="13" fill="' +
    n[2] +
    '" style="--d:' +
    i * -0.8 +
    "s;filter:drop-shadow(0 0 10px " +
    n[2] +
    ')"/>',
).join("");
links.innerHTML =
  PAIRS.map(() => '<path class="lk"/>').join("") + NODE_POINTS.map(() => '<path class="lost"/>').join("");
const circles = nodes.querySelectorAll("circle"),
  paths = links.querySelectorAll("path");
let raf = 0,
  running = true;
function draw(time) {
  raf = 0;
  const s = prefersReducedMotion() ? 0 : time / 1000;
  const P = NODE_POINTS.map((n, i) => [
    n[0] + 14 * Math.sin(s * 0.5 + i * 1.7),
    n[1] + 11 * Math.cos(s * 0.42 + i * 2.3),
  ]);
  const h = [HOLE[0] + 9 * Math.sin(s * 0.33), HOLE[1] + 9 * Math.cos(s * 0.29)];
  P.forEach((p, i) => {
    circles[i].setAttribute("cx", p[0].toFixed(1));
    circles[i].setAttribute("cy", p[1].toFixed(1));
  });
  const curve = (a, b, k) => {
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
  PAIRS.forEach((pr, k) => paths[k].setAttribute("d", curve(P[pr[0]], P[pr[1]], k)));
  P.forEach((p, i) => paths[PAIRS.length + i].setAttribute("d", curve(p, h, i + 7)));
  hole.setAttribute("cx", h[0].toFixed(1));
  hole.setAttribute("cy", h[1].toFixed(1));
  caption.setAttribute("x", h[0].toFixed(1));
  caption.setAttribute("y", (h[1] + 12).toFixed(1));
  if (running && !prefersReducedMotion() && !document.hidden) raf = requestAnimationFrame(draw);
}
const kick = () => {
  if (!raf) raf = requestAnimationFrame(draw);
};
document.addEventListener("visibilitychange", kick);
reducedMotionQuery.addEventListener("change", kick);
kick();
