import { $, esc, RM, goTo } from "./core.js";
import { t, t as translate, tf, fmtDate, lang, href } from "./i18n.js";
import { TOPO } from "./topo.js";
import { pageData } from "./page-data.js";

// FlyRank AI internship: the three tracks, their assignments and the three cases (src/data/flyrank.json).
const { tracks: T, cases: CASES } = pageData.flyrank;
const TIC = [
  '<path d="M4 12h3l2-6 3 12 2-6h6"/>',
  '<path d="M12 3l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 17l8 4 8-4"/>',
  '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4M9 8.5l-2 2 2 2M15 8.5l2 2-2 2"/>',
];
const tic = (i, c) =>
  '<svg class="tic' + (c ? " " + c : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + TIC[i] + "</svg>";
const tabs = $("#tabs"),
  viz = $("#viz"),
  fdet = $("#fdet"),
  panel = $("#panel");
let cur = 2,
  sel = null,
  timers = [],
  seen = false;
$("#arch").innerHTML +=
  T.map(
    (t, i) =>
      '<button type="button" class="arow" data-t="' +
      i +
      '" style="--d:' +
      t.darkColor +
      '"><b>' +
      tic(i) +
      esc(t.name) +
      '</b><span class="mstrip">' +
      t.tasks.map((k, n) => '<i class="' + (k.final ? "cap" : "") + '" style="--n:' + n + '"></i>').join("") +
      "</span><small>" +
      tf("{n} entregas, certificado el {d}", { n: t.tasks.length, d: fmtDate(t.certifiedOn, 1) }) +
      "</small></button>",
  ).join("") +
  '<p class="next">' +
  translate(
    "Después vienen Machine Learning, UX/UI y Marketing. Cada uno se suma acá como un trayecto más cuando empiece, y no toca los nodos del portfolio.",
  ) +
  "</p>";
tabs.innerHTML = T.map(
  (t, i) =>
    '<button type="button" class="tab" role="tab" id="tab-' +
    t.id +
    '" aria-controls="panel" style="--d:' +
    t.darkColor +
    '"><b>' +
    tic(i) +
    esc(t.name) +
    "</b><small>" +
    tf("{n} entregas", { n: t.tasks.length }) +
    "</small></button>",
).join("");
$("#certs").innerHTML = T.map(
  (t) =>
    '<div style="--d:' +
    t.darkColor +
    '"><span class="seal" aria-hidden="true"><svg viewBox="0 0 40 40"><circle class="ring" cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="11.5"/><path d="M15 20.5l3.4 3.4L25.5 17"/></svg></span><b>' +
    esc(t.name) +
    "</b>" +
    tf("Requisitos cumplidos el {d}.", { d: fmtDate(t.certifiedOn, 1) }) +
    ' <a href="' +
    esc(t.certificateUrl) +
    '">' +
    translate("Verificar") +
    "</a></div>",
).join("");
function goF(id, block) {
  goTo($("#" + id), block || 64);
}
const lab = (k) =>
  esc(tf("Semana {n}", { n: k.week })) + ": " + esc(k.title) + (k.final ? esc(t(", proyecto final")) : "");
let mode = "viz";
/* la lista muestra todas las entregas con su título y qué se puede abrir de cada una */
function tagsOf(t, k) {
  const g = [];
  if (k.final) g.push(translate("Proyecto final"));
  if (k.links.some((l) => l.label === translate("Probarlo") || l.label === translate("Verlo")))
    g.push(translate("Demo"));
  if (k.links.some((l) => l.label === translate("Repositorio"))) g.push(translate("Repositorio"));
  if (k.caseId || (t.finalProject && t.finalProject.taskIds.includes(k.id) && !k.final))
    g.push(translate("En un caso"));
  return g;
}
function listHTML(t) {
  return (
    '<ol class="flist" role="group" aria-label="' +
    esc(tf("Entregas de {t}", { t: t.name })) +
    '">' +
    t.tasks
      .map(
        (k, i) =>
          '<li><button type="button" class="frow tk' +
          (k.final ? " cap" : "") +
          '" data-i="' +
          i +
          '" aria-pressed="false" tabindex="-1"><span class="w">' +
          esc(tf("Semana {n}", { n: k.week })) +
          "</span><b>" +
          esc(k.title) +
          '</b><span class="ft">' +
          tagsOf(t, k)
            .map((x) => "<i>" + esc(x) + "</i>")
            .join("") +
          "</span></button></li>",
      )
      .join("") +
    "</ol>"
  );
}
function vizHTML(t) {
  if (mode === "list") return listHTML(t);
  const g = ' role="group" aria-label="' + esc(tf("Entregas de {t}", { t: t.name })) + '"';
  if (t.layout === "leds")
    return (
      '<div class="pcb"><div class="leds"' +
      g +
      ">" +
      t.tasks
        .map(
          (k, i) =>
            '<button type="button" class="led tk' +
            (k.final ? " cap" : "") +
            '" style="--l:' +
            t.color +
            ";--i:" +
            i +
            '" data-i="' +
            i +
            '" aria-pressed="false" aria-label="' +
            lab(k) +
            '" tabindex="-1"><i></i><span class="w">' +
            k.week +
            "</span></button>",
        )
        .join("") +
      '</div><svg class="busv" id="bus" aria-hidden="true"></svg></div>'
    );
  if (t.layout === "stack") {
    const ci = t.tasks.findIndex((k) => k.final),
      c = t.tasks[ci];
    return (
      '<div class="stack"' +
      g +
      '><div class="layers">' +
      t.tasks
        .map((k, i) =>
          k.final
            ? ""
            : '<button type="button" class="layer tk" data-i="' +
              i +
              '" aria-pressed="false" aria-label="' +
              lab(k) +
              '" tabindex="-1"><span class="w">' +
              tf("Semana {n}", { n: k.week }) +
              "</span><b>" +
              esc(k.title) +
              '</b><span class="add">' +
              esc(k.outcome) +
              "</span></button>",
        )
        .join("") +
      "</div>" +
      '<button type="button" class="capbox tk" data-i="' +
      ci +
      '" aria-pressed="false" aria-label="' +
      lab(c) +
      '" tabindex="-1"><span class="w">' +
      tf("Semana {n}, proyecto final", { n: c.week }) +
      "</span><b>" +
      esc(t.finalProject.title) +
      "</b><small>" +
      translate("Las cinco capas juntas") +
      "</small></button></div>"
    );
  }
  return (
    '<div class="chain"' +
    g +
    ">" +
    t.tasks
      .map(
        (k, i) =>
          '<button type="button" class="step tk' +
          (k.final ? " cap" : "") +
          '" data-i="' +
          i +
          '" aria-pressed="false" aria-label="' +
          lab(k) +
          '" tabindex="-1"><span class="w">' +
          tf("Semana {n}", { n: k.week }) +
          '</span><span class="o">' +
          esc(k.outcome) +
          "</span><b>" +
          esc(k.title) +
          "</b></button>",
      )
      .join("") +
    "</div>"
  );
}
const tks = () => [...viz.querySelectorAll(".tk")].sort((a, b) => a.dataset.i - b.dataset.i);
function renderTrack(anim) {
  const t = T[cur];
  panel.style.setProperty("--l", t.color);
  panel.style.setProperty("--d", t.darkColor);
  panel.setAttribute("aria-labelledby", "tab-" + t.id);
  [...tabs.children].forEach((b, i) => {
    b.setAttribute("aria-selected", i === cur);
    b.tabIndex = i === cur ? 0 : -1;
  });
  $("#cap1").textContent = t.caption;
  $("#legend").textContent =
    mode === "list" ? translate("En orden de semana. Tocá una para ver su detalle.") : t.legend;
  viz.innerHTML = vizHTML(t);
  select(t.tasks.length - 1, false);
  drawBus();
  power(anim);
}
function select(i, focus) {
  const t = T[cur],
    k = t.tasks[i];
  sel = i;
  tks().forEach((b) => {
    const j = +b.dataset.i;
    b.setAttribute("aria-pressed", j === i);
    b.tabIndex = j === i ? 0 : -1;
  });
  if (focus) tks()[i].focus();
  const badge = k.final ? '<span class="badge">' + translate("Proyecto final aprobado") + "</span>" : "";
  const inBus = t.finalProject && t.finalProject.taskIds.includes(k.id) && !k.final;
  const caseId = k.caseId || (inBus ? t.finalProject.caseId : null);
  fdet.innerHTML =
    badge +
    '<div class="k">' +
    tf("Semana {n}", { n: k.week }) +
    (inBus ? esc(tf(", parte de {t}", { t: t.finalProject.title })) : "") +
    "</div><h3>" +
    esc(k.title) +
    "</h3><p>" +
    esc(k.summary) +
    "</p>" +
    (k.links.length
      ? '<div class="links">' +
        k.links.map((l) => '<a href="' + esc(l.url) + '">' + esc(l.label) + "</a>").join("") +
        "</div>"
      : "") +
    (caseId
      ? '<a href="#' +
        caseId +
        '" class="tocase" data-case="' +
        caseId +
        '">' +
        esc(tf("Ver el caso de {t}", { t: CASES.find((c) => c.id === caseId).title })) +
        "</a>"
      : "");
}
function power(anim) {
  timers.forEach(clearTimeout);
  timers = [];
  const els = tks();
  if (!anim || RM()) {
    els.forEach((e) => e.classList.add("on"));
    return;
  }
  els.forEach((e) => e.classList.remove("on"));
  const step = els.length > 8 ? 70 : 140;
  els.forEach((e, i) =>
    timers.push(
      setTimeout(
        () => e.classList.add("on"),
        160 + i * step + (e.classList.contains("cap") || e.classList.contains("capbox") ? 220 : 0),
      ),
    ),
  );
}
function drawBus() {
  const t = T[cur],
    bus = $("#bus");
  if (!bus) return;
  bus.innerHTML = "";
  if (!t.finalProject) {
    bus.style.height = "8px";
    return;
  }
  bus.style.height = "46px";
  const br = bus.getBoundingClientRect();
  if (!br.width) return;
  const xs = [];
  tks().forEach((b, i) => {
    if (t.finalProject.taskIds.includes(t.tasks[i].id)) {
      const r = b.querySelector("i").getBoundingClientRect();
      xs.push(r.left + r.width / 2 - br.left);
    }
  });
  const y = 26;
  let d = "M" + xs[0] + " " + y + "H" + xs[xs.length - 1];
  for (const x of xs) d += "M" + x + " 0V" + y;
  const lx = Math.min(xs[0], br.width - 140);
  bus.innerHTML =
    '<path d="' +
    d +
    '"/>' +
    xs.map((x) => '<circle cx="' + x + '" cy="' + y + '" r="2.6"/>').join("") +
    '<text x="' +
    lx +
    '" y="' +
    (y + 17) +
    '">' +
    esc(t.finalProject.title) +
    "</text>";
}
$("#cases").innerHTML = CASES.map((c, i) => {
  const t = T.find((x) => x.id === c.track);
  const media =
    '<figure class="shot" style="margin:0"><img src="' +
    href("/img/" + c.image.file) +
    '" alt="' +
    esc(c.image.alt) +
    '" width="' +
    (c.image.width || 960) +
    '" height="' +
    (c.image.height || 840) +
    '" loading="lazy"></figure><p class="cap2">' +
    esc(c.caption || translate("Captura real de la pantalla principal.")) +
    "</p>";
  const made =
    '<div class="made" style="--d:' +
    t.darkColor +
    '">' +
    esc(tf("Entregas de {t} que lo forman", { t: t.name })) +
    '<div class="mstrip">' +
    t.tasks
      .map(
        (k, n) =>
          '<i class="' +
          (k.final ? "cap " : "") +
          (c.taskIds.includes(k.id) ? "hit" : "") +
          '" style="--n:' +
          n +
          '"></i>',
      )
      .join("") +
    "</div></div>";
  return (
    '<article class="case' +
    (i % 2 ? " flip" : "") +
    '" id="' +
    c.id +
    '" style="--c:' +
    t.darkColor +
    '"><div><div class="k">' +
    esc(c.kicker) +
    "</div><h3>" +
    esc(c.title) +
    "</h3><p>" +
    esc(c.lede) +
    '</p><div class="facts">' +
    c.facts.map((f) => "<div><b>" + esc(f.value) + "</b><span>" + esc(f.label) + "</span></div>").join("") +
    "</div><ul>" +
    c.highlights.map((d) => "<li>" + esc(d) + "</li>").join("") +
    '</ul><div class="links" style="color:var(--c-acc)">' +
    c.links.map((l) => '<a href="' + esc(l.url) + '">' + esc(l.label) + "</a>").join("") +
    '</div></div><div class="cmedia">' +
    media +
    made +
    "</div></article>"
  );
}).join("");
{
  const rd = $(".f .read"),
    dsep = lang === "es" ? "," : ".",
    nums = [...rd.querySelectorAll("b[data-n]")];
  let done = false;
  nums.forEach((b) => (b.textContent = b.dataset.n.replace(",", dsep)));
  const run = () => {
    if (done) return;
    done = true;
    if (RM()) return;
    const t0 = performance.now(),
      D = 1400;
    const f = (now) => {
      const k = Math.min(1, (now - t0) / D),
        e = 1 - Math.pow(1 - k, 3);
      for (const b of nums) {
        const tx = b.dataset.n,
          dec = tx.includes(","),
          v = parseFloat(tx.replace(",", "."));
        b.textContent = dec ? (v * e).toFixed(1).replace(".", dsep) : String(Math.round(v * e));
      }
      if (k < 1) requestAnimationFrame(f);
      else nums.forEach((b) => (b.textContent = b.dataset.n.replace(",", dsep)));
    };
    requestAnimationFrame(f);
  };
  if (window.IntersectionObserver) {
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((x) => x.isIntersecting)) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(rd);
  } else run();
}
$("#arch").addEventListener("click", (e) => {
  const b = e.target.closest(".arow");
  if (!b) return;
  cur = +b.dataset.t;
  renderTrack(true);
  goF("f-tray");
});
tabs.addEventListener("click", (e) => {
  const b = e.target.closest(".tab");
  if (!b) return;
  cur = [...tabs.children].indexOf(b);
  renderTrack(true);
});
tabs.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  e.preventDefault();
  cur = (cur + (e.key === "ArrowRight" ? 1 : 2)) % 3;
  renderTrack(true);
  tabs.children[cur].focus();
});
viz.addEventListener("click", (e) => {
  const b = e.target.closest(".tk");
  if (b) select(+b.dataset.i, false);
});
viz.addEventListener("keydown", (e) => {
  const n = T[cur].tasks.length;
  let i;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") i = (sel + 1) % n;
  else if (e.key === "ArrowLeft" || e.key === "ArrowDown") i = (sel - 1 + n) % n;
  else if (e.key === "Home") i = 0;
  else if (e.key === "End") i = n - 1;
  else return;
  e.preventDefault();
  select(i, true);
});
$("#fmode").addEventListener("click", (e) => {
  const b = e.target.closest("[data-m]");
  if (!b || b.dataset.m === mode) return;
  mode = b.dataset.m;
  $("#fmode")
    .querySelectorAll("[data-m]")
    .forEach((x) => x.setAttribute("aria-pressed", x.dataset.m === mode));
  const keep = sel;
  renderTrack(false);
  select(keep, false);
});
fdet.addEventListener("click", (e) => {
  const a = e.target.closest("[data-case]");
  if (!a) return;
  e.preventDefault();
  history.pushState(null, "", "#" + a.dataset.case);
  goF(a.dataset.case, 72);
});
renderTrack(false);
tks().forEach((e) => e.classList.remove("on"));
new IntersectionObserver(
  ([en]) => {
    if (en.isIntersecting && !seen) {
      seen = true;
      power(true);
    }
  },
  { threshold: 0.5 },
).observe(viz);
new ResizeObserver(() => drawBus()).observe(viz);

/* portfolio a FlyRank: el caso vive en un solo lugar */

/* Links from the portfolio land here with a hash: #tr-backend opens a track,
   #fe-shader selects an assignment, #c-ld scrolls to a case. */
function route() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const ti = T.findIndex((x) => "tr-" + x.id === id);
  if (ti >= 0) {
    cur = ti;
    renderTrack(false);
    goF("f-tray");
    return;
  }
  const tj = T.findIndex((x) => x.tasks.some((k) => k.id === id));
  if (tj >= 0) {
    cur = tj;
    renderTrack(false);
    select(
      T[cur].tasks.findIndex((k) => k.id === id),
      false,
    );
    goF("f-tray");
    return;
  }
  if (CASES.some((c) => c.id === id)) goF(id, 72);
}
addEventListener("hashchange", route);
if (location.hash) requestAnimationFrame(route);
TOPO($("#ftopo"), ["#80550c", "#2f4fa8", "#6b3a8a"], 0.85);
