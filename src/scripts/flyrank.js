import { $, escapeHtml, prefersReducedMotion, goTo } from "./core.js";
import { t, tf, formatDate, lang } from "./i18n.js";
import { drawTopography } from "./topo.js";
import { pageData } from "./page-data.js";

// FlyRank AI internship: the three tracks, their assignments and the three cases (src/data/flyrank.json).
const { tracks: TRACKS, cases: CASES } = pageData.flyrank;
const TRACK_ICONS = [
  '<path d="M4 12h3l2-6 3 12 2-6h6"/>',
  '<path d="M12 3l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 17l8 4 8-4"/>',
  '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4M9 8.5l-2 2 2 2M15 8.5l2 2-2 2"/>',
];
const trackIcon = (i, extraClass) =>
  '<svg class="tic' +
  (extraClass ? " " + extraClass : "") +
  '" viewBox="0 0 24 24" aria-hidden="true">' +
  TRACK_ICONS[i] +
  "</svg>";
const tabs = $("#tabs"),
  trackView = $("#viz"),
  taskDetail = $("#fdet"),
  panel = $("#panel");
let currentTrack = 2,
  selectedTask = null,
  timers = [],
  seen = false;
$("#arch").innerHTML +=
  TRACKS.map(
    (track, i) =>
      '<button type="button" class="arow" data-t="' +
      i +
      '" style="--d:' +
      track.darkColor +
      '"><b>' +
      trackIcon(i) +
      escapeHtml(track.name) +
      '</b><span class="mstrip">' +
      track.tasks.map((task, n) => '<i class="' + (task.final ? "cap" : "") + '" style="--n:' + n + '"></i>').join("") +
      "</span><small>" +
      tf("{n} entregas, certificado el {d}", { n: track.tasks.length, d: formatDate(track.certifiedOn, 1) }) +
      "</small></button>",
  ).join("") +
  '<p class="next">' +
  t(
    "Después vienen Machine Learning, UX/UI y Marketing. Cada uno se suma acá como un trayecto más cuando empiece, y no toca los nodos del portfolio.",
  ) +
  "</p>";
tabs.innerHTML = TRACKS.map(
  (track, i) =>
    '<button type="button" class="tab" role="tab" id="tab-' +
    track.id +
    '" aria-controls="panel" style="--d:' +
    track.darkColor +
    '"><b>' +
    trackIcon(i) +
    escapeHtml(track.name) +
    "</b><small>" +
    tf("{n} entregas", { n: track.tasks.length }) +
    "</small></button>",
).join("");
$("#certs").innerHTML = TRACKS.map(
  (track) =>
    '<div style="--d:' +
    track.darkColor +
    '"><span class="seal" aria-hidden="true"><svg viewBox="0 0 40 40"><circle class="ring" cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="11.5"/><path d="M15 20.5l3.4 3.4L25.5 17"/></svg></span><b>' +
    escapeHtml(track.name) +
    "</b>" +
    tf("Requisitos cumplidos el {d}.", { d: formatDate(track.certifiedOn, 1) }) +
    ' <a href="' +
    escapeHtml(track.certificateUrl) +
    '">' +
    t("Verificar") +
    "</a></div>",
).join("");
function scrollToSection(id, block) {
  goTo($("#" + id), block || 64);
}
const taskLabel = (task) =>
  escapeHtml(tf("Semana {n}", { n: task.week })) +
  ": " +
  escapeHtml(task.title) +
  (task.final ? escapeHtml(t(", proyecto final")) : "");
let trackMode = "viz";
/* la lista muestra todas las entregas con su título y qué se puede abrir de cada una */
function taskTags(track, task) {
  const g = [];
  if (task.final) g.push(t("Proyecto final"));
  if (task.links.some((l) => l.label === t("Probarlo") || l.label === t("Verlo"))) g.push(t("Demo"));
  if (task.links.some((l) => l.label === t("Repositorio"))) g.push(t("Repositorio"));
  if (task.caseId || (track.finalProject && track.finalProject.taskIds.includes(task.id) && !task.final))
    g.push(t("En un caso"));
  return g;
}
function listHTML(track) {
  return (
    '<ol class="flist" role="group" aria-label="' +
    escapeHtml(tf("Entregas de {t}", { t: track.name })) +
    '">' +
    track.tasks
      .map(
        (task, i) =>
          '<li><button type="button" class="frow tk' +
          (task.final ? " cap" : "") +
          '" data-i="' +
          i +
          '" aria-pressed="false" tabindex="-1"><span class="w">' +
          escapeHtml(tf("Semana {n}", { n: task.week })) +
          "</span><b>" +
          escapeHtml(task.title) +
          '</b><span class="ft">' +
          taskTags(track, task)
            .map((x) => "<i>" + escapeHtml(x) + "</i>")
            .join("") +
          "</span></button></li>",
      )
      .join("") +
    "</ol>"
  );
}
function trackHTML(track) {
  if (trackMode === "list") return listHTML(track);
  const g = ' role="group" aria-label="' + escapeHtml(tf("Entregas de {t}", { t: track.name })) + '"';
  if (track.layout === "leds")
    return (
      '<div class="pcb"><div class="leds"' +
      g +
      ">" +
      track.tasks
        .map(
          (task, i) =>
            '<button type="button" class="led tk' +
            (task.final ? " cap" : "") +
            '" style="--l:' +
            track.color +
            ";--i:" +
            i +
            '" data-i="' +
            i +
            '" aria-pressed="false" aria-label="' +
            taskLabel(task) +
            '" tabindex="-1"><i></i><span class="w">' +
            task.week +
            "</span></button>",
        )
        .join("") +
      '</div><svg class="busv" id="bus" aria-hidden="true"></svg></div>'
    );
  if (track.layout === "stack") {
    const finalIndex = track.tasks.findIndex((task) => task.final),
      finalTask = track.tasks[finalIndex];
    return (
      '<div class="stack"' +
      g +
      '><div class="layers">' +
      track.tasks
        .map((task, i) =>
          task.final
            ? ""
            : '<button type="button" class="layer tk" data-i="' +
              i +
              '" aria-pressed="false" aria-label="' +
              taskLabel(task) +
              '" tabindex="-1"><span class="w">' +
              tf("Semana {n}", { n: task.week }) +
              "</span><b>" +
              escapeHtml(task.title) +
              '</b><span class="add">' +
              escapeHtml(task.outcome) +
              "</span></button>",
        )
        .join("") +
      "</div>" +
      '<button type="button" class="capbox tk" data-i="' +
      finalIndex +
      '" aria-pressed="false" aria-label="' +
      taskLabel(finalTask) +
      '" tabindex="-1"><span class="w">' +
      tf("Semana {n}, proyecto final", { n: finalTask.week }) +
      "</span><b>" +
      escapeHtml(track.finalProject.title) +
      "</b><small>" +
      t("Las cinco capas juntas") +
      "</small></button></div>"
    );
  }
  return (
    '<div class="chain"' +
    g +
    ">" +
    track.tasks
      .map(
        (task, i) =>
          '<button type="button" class="step tk' +
          (task.final ? " cap" : "") +
          '" data-i="' +
          i +
          '" aria-pressed="false" aria-label="' +
          taskLabel(task) +
          '" tabindex="-1"><span class="w">' +
          tf("Semana {n}", { n: task.week }) +
          '</span><span class="o">' +
          escapeHtml(task.outcome) +
          "</span><b>" +
          escapeHtml(task.title) +
          "</b></button>",
      )
      .join("") +
    "</div>"
  );
}
const taskButtons = () => [...trackView.querySelectorAll(".tk")].sort((a, b) => a.dataset.i - b.dataset.i);
function renderTrack(anim) {
  const track = TRACKS[currentTrack];
  panel.style.setProperty("--l", track.color);
  panel.style.setProperty("--d", track.darkColor);
  panel.setAttribute("aria-labelledby", "tab-" + track.id);
  [...tabs.children].forEach((b, i) => {
    b.setAttribute("aria-selected", i === currentTrack);
    b.tabIndex = i === currentTrack ? 0 : -1;
  });
  $("#cap1").textContent = track.caption;
  $("#legend").textContent =
    trackMode === "list" ? t("En orden de semana. Tocá una para ver su detalle.") : track.legend;
  trackView.innerHTML = trackHTML(track);
  selectTask(track.tasks.length - 1, false);
  drawFinalProjectLine();
  lightUp(anim);
}
function selectTask(i, focus) {
  const track = TRACKS[currentTrack],
    task = track.tasks[i];
  selectedTask = i;
  taskButtons().forEach((b) => {
    const j = +b.dataset.i;
    b.setAttribute("aria-pressed", j === i);
    b.tabIndex = j === i ? 0 : -1;
  });
  if (focus) taskButtons()[i].focus();
  const badge = task.final ? '<span class="badge">' + t("Proyecto final aprobado") + "</span>" : "";
  const inBus = track.finalProject && track.finalProject.taskIds.includes(task.id) && !task.final;
  const caseId = task.caseId || (inBus ? track.finalProject.caseId : null);
  taskDetail.innerHTML =
    badge +
    '<div class="k">' +
    tf("Semana {n}", { n: task.week }) +
    (inBus ? escapeHtml(tf(", parte de {t}", { t: track.finalProject.title })) : "") +
    "</div><h3>" +
    escapeHtml(task.title) +
    "</h3><p>" +
    escapeHtml(task.summary) +
    "</p>" +
    (task.links.length
      ? '<div class="links">' +
        task.links.map((l) => '<a href="' + escapeHtml(l.url) + '">' + escapeHtml(l.label) + "</a>").join("") +
        "</div>"
      : "") +
    (caseId
      ? '<a href="#' +
        caseId +
        '" class="tocase" data-case="' +
        caseId +
        '">' +
        escapeHtml(tf("Ver el caso de {t}", { t: CASES.find((c) => c.id === caseId).title })) +
        "</a>"
      : "");
}
function lightUp(anim) {
  timers.forEach(clearTimeout);
  timers = [];
  const els = taskButtons();
  if (!anim || prefersReducedMotion()) {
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
function drawFinalProjectLine() {
  const track = TRACKS[currentTrack],
    line = $("#bus");
  if (!line) return;
  line.innerHTML = "";
  if (!track.finalProject) {
    line.style.height = "8px";
    return;
  }
  line.style.height = "46px";
  const br = line.getBoundingClientRect();
  if (!br.width) return;
  const xs = [];
  taskButtons().forEach((b, i) => {
    if (track.finalProject.taskIds.includes(track.tasks[i].id)) {
      const r = b.querySelector("i").getBoundingClientRect();
      xs.push(r.left + r.width / 2 - br.left);
    }
  });
  const y = 26;
  let d = "M" + xs[0] + " " + y + "H" + xs[xs.length - 1];
  for (const x of xs) d += "M" + x + " 0V" + y;
  const lx = Math.min(xs[0], br.width - 140);
  line.innerHTML =
    '<path d="' +
    d +
    '"/>' +
    xs.map((x) => '<circle cx="' + x + '" cy="' + y + '" r="2.6"/>').join("") +
    '<text x="' +
    lx +
    '" y="' +
    (y + 17) +
    '">' +
    escapeHtml(track.finalProject.title) +
    "</text>";
}
$("#cases").innerHTML = CASES.map((c, i) => {
  const track = TRACKS.find((x) => x.id === c.track);
  const media =
    '<figure class="shot" style="margin:0"><img src="' +
    c.image.src +
    '" srcset="' +
    c.image.srcset +
    '" sizes="(width <= 760px) 100vw, 55vw" alt="' +
    escapeHtml(c.image.alt) +
    '" width="' +
    c.image.width +
    '" height="' +
    c.image.height +
    '" loading="lazy"></figure><p class="cap2">' +
    escapeHtml(c.caption || t("Captura real de la pantalla principal.")) +
    "</p>";
  const made =
    '<div class="made" style="--d:' +
    track.darkColor +
    '">' +
    escapeHtml(tf("Entregas de {t} que lo forman", { t: track.name })) +
    '<div class="mstrip">' +
    track.tasks
      .map(
        (task, n) =>
          '<i class="' +
          (task.final ? "cap " : "") +
          (c.taskIds.includes(task.id) ? "hit" : "") +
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
    track.darkColor +
    '"><div><div class="k">' +
    escapeHtml(c.kicker) +
    "</div><h3>" +
    escapeHtml(c.title) +
    "</h3><p>" +
    escapeHtml(c.lede) +
    '</p><div class="facts">' +
    c.facts
      .map((f) => "<div><b>" + escapeHtml(f.value) + "</b><span>" + escapeHtml(f.label) + "</span></div>")
      .join("") +
    "</div><ul>" +
    c.highlights.map((d) => "<li>" + escapeHtml(d) + "</li>").join("") +
    '</ul><div class="links" style="color:var(--c-acc)">' +
    c.links.map((l) => '<a href="' + escapeHtml(l.url) + '">' + escapeHtml(l.label) + "</a>").join("") +
    '</div></div><div class="cmedia">' +
    media +
    made +
    "</div></article>"
  );
}).join("");
{
  const readBox = $(".f .read"),
    decimalMark = lang === "es" ? "," : ".",
    numbers = [...readBox.querySelectorAll("b[data-n]")];
  let done = false;
  numbers.forEach((b) => (b.textContent = b.dataset.n.replace(",", decimalMark)));
  const run = () => {
    if (done) return;
    done = true;
    if (prefersReducedMotion()) return;
    const t0 = performance.now(),
      D = 1400;
    const f = (now) => {
      const progress = Math.min(1, (now - t0) / D),
        e = 1 - Math.pow(1 - progress, 3);
      for (const b of numbers) {
        const tx = b.dataset.n,
          dec = tx.includes(","),
          v = parseFloat(tx.replace(",", "."));
        b.textContent = dec ? (v * e).toFixed(1).replace(".", decimalMark) : String(Math.round(v * e));
      }
      if (progress < 1) requestAnimationFrame(f);
      else numbers.forEach((b) => (b.textContent = b.dataset.n.replace(",", decimalMark)));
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
    io.observe(readBox);
  } else run();
}
$("#arch").addEventListener("click", (e) => {
  const b = e.target.closest(".arow");
  if (!b) return;
  currentTrack = +b.dataset.t;
  renderTrack(true);
  scrollToSection("f-tray");
});
tabs.addEventListener("click", (e) => {
  const b = e.target.closest(".tab");
  if (!b) return;
  currentTrack = [...tabs.children].indexOf(b);
  renderTrack(true);
});
tabs.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  e.preventDefault();
  currentTrack = (currentTrack + (e.key === "ArrowRight" ? 1 : 2)) % 3;
  renderTrack(true);
  tabs.children[currentTrack].focus();
});
trackView.addEventListener("click", (e) => {
  const b = e.target.closest(".tk");
  if (b) selectTask(+b.dataset.i, false);
});
trackView.addEventListener("keydown", (e) => {
  const n = TRACKS[currentTrack].tasks.length;
  let i;
  if (e.key === "ArrowRight" || e.key === "ArrowUp") i = (selectedTask + 1) % n;
  else if (e.key === "ArrowLeft" || e.key === "ArrowDown") i = (selectedTask - 1 + n) % n;
  else if (e.key === "Home") i = 0;
  else if (e.key === "End") i = n - 1;
  else return;
  e.preventDefault();
  selectTask(i, true);
});
$("#fmode").addEventListener("click", (e) => {
  const b = e.target.closest("[data-m]");
  if (!b || b.dataset.m === trackMode) return;
  trackMode = b.dataset.m;
  $("#fmode")
    .querySelectorAll("[data-m]")
    .forEach((x) => x.setAttribute("aria-pressed", x.dataset.m === trackMode));
  const keep = selectedTask;
  renderTrack(false);
  selectTask(keep, false);
});
taskDetail.addEventListener("click", (e) => {
  const a = e.target.closest("[data-case]");
  if (!a) return;
  e.preventDefault();
  history.pushState(null, "", "#" + a.dataset.case);
  scrollToSection(a.dataset.case, 72);
});
renderTrack(false);
taskButtons().forEach((e) => e.classList.remove("on"));
new IntersectionObserver(
  ([en]) => {
    if (en.isIntersecting && !seen) {
      seen = true;
      lightUp(true);
    }
  },
  { threshold: 0.5 },
).observe(trackView);
new ResizeObserver(() => drawFinalProjectLine()).observe(trackView);

/* portfolio a FlyRank: el caso vive en un solo lugar */

/* Links from the portfolio land here with a hash: #tr-backend opens a track,
   #fe-shader selects an assignment, #c-ld scrolls to a case. */
function route() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!id) return;
  const trackIndex = TRACKS.findIndex((x) => "tr-" + x.id === id);
  if (trackIndex >= 0) {
    currentTrack = trackIndex;
    renderTrack(false);
    scrollToSection("f-tray");
    return;
  }
  const taskTrackIndex = TRACKS.findIndex((x) => x.tasks.some((task) => task.id === id));
  if (taskTrackIndex >= 0) {
    currentTrack = taskTrackIndex;
    renderTrack(false);
    selectTask(
      TRACKS[currentTrack].tasks.findIndex((task) => task.id === id),
      false,
    );
    scrollToSection("f-tray");
    return;
  }
  if (CASES.some((c) => c.id === id)) scrollToSection(id, 72);
}
addEventListener("hashchange", route);
if (location.hash) requestAnimationFrame(route);
drawTopography($("#ftopo"), ["#80550c", "#2f4fa8", "#6b3a8a"], 0.85);
