import { $, escapeHtml, withViewTransition, goTo } from "./core.js";
import { t, tf } from "./i18n.js";
import { AREAS, PROJECTS, projectIcon } from "./projects-data.js";
import { pageData } from "./page-data.js";

/* The projects page: the wall of 16 cards with its filters and order, and the viewer that opens a project
   with its screenshots. */
function initProjectWall() {
  const wall = $("#wall");
  if (!wall) return;
  // The filter bar is stuck once its top reaches the 70 px it keeps under the pill (pages.css).
  const filterBar = $(".wbar");
  new IntersectionObserver(([e]) => filterBar.classList.toggle("stuck", e.intersectionRatio < 1), {
    rootMargin: "-71px 0px 0px 0px",
    threshold: 1,
  }).observe(filterBar);
  /* each screenshot comes in several widths (src/lib/page-data.ts); Inventario's also has a light version */
  const screenshotsOf = (p) =>
    pageData.screenshots[p.id].map((s) => ({
      ...s,
      alt: s.alt || p.title,
      light: s.light && { ...s.light, alt: s.light.alt || s.alt || p.title },
    }));
  const byYear = (a, b) => b.year - a.year;
  const byYearList = PROJECTS.slice().sort(byYear);
  /* filtros con su conteo adentro: una sola fila por criterio */
  let areaFilter = "all",
    originFilter = "all";
  const counts = { all: PROJECTS.length, university: 0, internship: 0, personal: 0 };
  for (const p of PROJECTS) counts[p.source]++;
  const ORIGIN_LABELS = {
    all: t("Todos"),
    university: t("Facultad"),
    internship: t("Pasantía"),
    personal: t("Propios"),
  };
  const countBadge = (n) => ' <b class="fn">' + n + "</b>";
  $("#wf").innerHTML =
    '<button type="button" data-fa="all" aria-pressed="true">' +
    t("Todas las áreas") +
    countBadge(PROJECTS.length) +
    "</button>" +
    AREAS.map(
      (n) =>
        '<button type="button" data-fa="' +
        n.id +
        '" aria-pressed="false" style="--c:' +
        n.color +
        ";--g:" +
        n.glowColor +
        '"><i aria-hidden="true"></i>' +
        escapeHtml(n.shortName) +
        countBadge(n.projects.length) +
        "</button>",
    ).join("");
  $("#wo").innerHTML = Object.keys(ORIGIN_LABELS)
    .map(
      (k) =>
        '<button type="button" data-fo="' +
        k +
        '" aria-pressed="' +
        (k === "all") +
        '">' +
        escapeHtml(ORIGIN_LABELS[k]) +
        countBadge(counts[k]) +
        "</button>",
    )
    .join("");

  /* tarjetas parejas: el dato que distingue al proyecto arriba, sin capturas; las capturas y el detalle se ven al abrir el proyecto */
  const cardHTML = (p) => {
    const screenshotCount = p.screenshotCount;
    return (
      '<article class="wc" id="w-' +
      p.id +
      '" data-n="' +
      p.area.id +
      '" data-o="' +
      p.source +
      '" style="--c:' +
      p.area.color +
      ";--g:" +
      p.area.glowColor +
      '">' +
      '<div class="wv num" aria-hidden="true" style="--len:' +
      p.stat.length +
      '"><b>' +
      escapeHtml(p.stat) +
      "</b><span>" +
      escapeHtml(p.statLabel) +
      "</span></div>" +
      '<div class="wb"><p class="wm"><span>' +
      escapeHtml(p.area.shortName) +
      "</span><span>" +
      escapeHtml(p.origin) +
      "</span><span>" +
      escapeHtml(p.year) +
      "</span></p>" +
      '<h3><button type="button" class="wopen" data-p="' +
      p.id +
      '">' +
      projectIcon(p.id) +
      "<span>" +
      escapeHtml(p.title) +
      "</span></button></h3>" +
      '<p class="wx">' +
      escapeHtml(p.summary) +
      "</p>" +
      '<p class="wfoot"><span class="wsee">' +
      (screenshotCount > 1 ? tf("Ver el proyecto y sus {n} capturas", { n: screenshotCount }) : t("Ver el proyecto")) +
      "</span>" +
      '<span class="wl">' +
      p.links.map((l) => '<a href="' + escapeHtml(l.url) + '">' + escapeHtml(l.label) + "</a>").join("") +
      "</span></p></div></article>"
    );
  };
  wall.innerHTML = byYearList.map(cardHTML).join("");
  const cards = [...wall.children];

  /* orden por año o por área; cada grupo lleva su título */
  let sortOrder = "year";
  const sortBox = document.createElement("div");
  sortBox.className = "wsort";
  sortBox.setAttribute("role", "group");
  sortBox.setAttribute("aria-label", t("Ordenar"));
  sortBox.innerHTML =
    "<span>" +
    t("Ordenar por") +
    '</span><button type="button" data-so="year" aria-pressed="true">' +
    t("Año") +
    '</button><button type="button" data-so="area" aria-pressed="false">' +
    t("Área") +
    "</button>";
  $("#wo").after(sortBox);
  const groupKey = (c) => (sortOrder === "year" ? c.dataset.y : c.dataset.n);
  function sortCards() {
    const projectOf = (c) => PROJECTS.find((p) => "w-" + p.id === c.id);
    const sorted = cards
      .slice()
      .sort((a, b) =>
        sortOrder === "year"
          ? byYear(projectOf(a), projectOf(b))
          : AREAS.findIndex((n) => n.id === a.dataset.n) - AREAS.findIndex((n) => n.id === b.dataset.n) ||
            byYear(projectOf(a), projectOf(b)),
      );
    wall.querySelectorAll(".wgh").forEach((h) => h.remove());
    let last = null;
    for (const c of sorted) {
      const k = groupKey(c);
      if (k !== last) {
        const h = document.createElement("h3");
        h.className = "wgh";
        h.dataset.gk = k;
        const n = AREAS.find((x) => x.id === k);
        h.innerHTML =
          sortOrder === "year"
            ? escapeHtml(k)
            : '<i style="--c:' + n.color + ";--g:" + n.glowColor + '"></i>' + escapeHtml(n.name);
        wall.append(h);
        last = k;
      }
      wall.append(c);
    }
    sortBox.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.so === sortOrder));
  }
  sortBox.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b && b.dataset.so !== sortOrder) {
      sortOrder = b.dataset.so;
      withViewTransition(() => {
        sortCards();
        applyFilters();
      });
    }
  });
  cards.forEach((c) => {
    c.dataset.y = PROJECTS.find((p) => "w-" + p.id === c.id).year;
  });
  sortCards();

  /* tarjetas parejas: cada descripción se corta en el último renglón que entra, con puntos suspensivos,
     así el alto de la tarjeta no cambia aunque el título o los enlaces ocupen dos renglones */
  function fitText() {
    for (const c of cards) {
      if (c.hidden) continue;
      const wb = c.querySelector(".wb"),
        wx = c.querySelector(".wx"),
        cs = getComputedStyle(wb),
        kids = [...wb.children];
      let used =
        parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + (parseFloat(cs.rowGap) || 0) * (kids.length - 1);
      for (const k of kids) if (k !== wx) used += k.offsetHeight;
      const lines = Math.floor((wb.clientHeight - used) / parseFloat(getComputedStyle(wx).lineHeight));
      wx.style.setProperty("--lines", Math.max(1, Math.min(4, lines)));
    }
  }
  new ResizeObserver(fitText).observe(wall);
  if (document.fonts) document.fonts.ready.then(fitText);

  function applyFilters() {
    let n = 0;
    for (const c of cards) {
      const on =
        (areaFilter === "all" || c.dataset.n === areaFilter) &&
        (originFilter === "all" || c.dataset.o === originFilter);
      c.hidden = !on;
      if (on) n++;
    }
    wall.querySelectorAll(".wgh").forEach((h) => {
      h.hidden = !cards.some((c) => !c.hidden && groupKey(c) === h.dataset.gk);
    });
    $("#wf")
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.fa === areaFilter));
    $("#wo")
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.fo === originFilter));
    $("#wcount").textContent = n === 1 ? t("1 proyecto") : tf("{n} proyectos", { n });
    fitText();
  }
  $("#wf").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) {
      areaFilter = b.dataset.fa;
      withViewTransition(applyFilters);
    }
  });
  $("#wo").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) {
      originFilter = b.dataset.fo;
      withViewTransition(applyFilters);
    }
  });
  applyFilters();

  /* el proyecto abierto: capturas de su README a la izquierda y todo el detalle a la derecha */
  const viewer = document.createElement("dialog");
  viewer.className = "gbox";
  viewer.innerHTML =
    '<div class="gbin"><div class="gmedia"><figure class="gfig"><img alt=""><figcaption></figcaption></figure>' +
    '<button type="button" class="gnav gprev" aria-label="' +
    t("Captura anterior") +
    '">‹</button><button type="button" class="gnav gnext" aria-label="' +
    t("Captura siguiente") +
    '">›</button>' +
    '<div class="gthumbs" role="group" aria-label="' +
    t("Capturas") +
    '"></div></div><div class="ginfo"></div>' +
    '<button type="button" class="gx" aria-label="' +
    t("Cerrar") +
    '">×</button></div>';
  document.body.append(viewer);
  let viewedProject = null,
    screenshotIndex = 0;
  const isDark = () => document.documentElement.dataset.theme === "dark";
  const forTheme = (s) => (s.light && !isDark() ? s.light : s);
  function showScreenshot(i) {
    const screenshots = screenshotsOf(viewedProject);
    screenshotIndex = (i + screenshots.length) % screenshots.length;
    // The light version of a screenshot brings its own alt text, and the caption follows it.
    const s = forTheme(screenshots[screenshotIndex]);
    const img = viewer.querySelector(".gfig img");
    img.classList.remove("in");
    void img.offsetWidth;
    img.sizes = "(width <= 820px) 100vw, 60vw";
    img.srcset = s.srcset;
    img.src = s.src;
    img.alt = s.alt;
    img.classList.add("in");
    viewer.querySelector(".gfig figcaption").textContent =
      (screenshots.length > 1
        ? screenshotIndex + 1 + " / " + screenshots.length + (s.alt && s.alt !== viewedProject.title ? ", " : "")
        : "") + (s.alt !== viewedProject.title ? s.alt : "");
    viewer.querySelectorAll(".gthumbs button").forEach((b, k) => b.setAttribute("aria-current", k === screenshotIndex));
  }
  function openProject(id) {
    viewedProject = PROJECTS.find((p) => p.id === id);
    if (!viewedProject) return;
    const screenshots = screenshotsOf(viewedProject);
    viewer.setAttribute("aria-label", viewedProject.title);
    viewer.style.setProperty("--c", viewedProject.area.color);
    viewer.style.setProperty("--g", viewedProject.area.glowColor);
    viewer.classList.toggle("one", screenshots.length < 2);
    viewer.querySelector(".gthumbs").innerHTML = screenshots
      .map(
        (s, k) =>
          '<button type="button" data-k="' +
          k +
          '" aria-label="' +
          escapeHtml(tf("Captura {n}", { n: k + 1 })) +
          '"><img src="' +
          forTheme(s).thumbnail +
          '" alt="" loading="lazy"></button>',
      )
      .join("");
    viewer.querySelector(".ginfo").innerHTML =
      '<p class="wm"><span>' +
      escapeHtml(viewedProject.area.shortName) +
      "</span><span>" +
      escapeHtml(viewedProject.origin) +
      "</span><span>" +
      escapeHtml(viewedProject.year) +
      "</span></p>" +
      "<h2>" +
      projectIcon(viewedProject.id) +
      "<span>" +
      escapeHtml(viewedProject.title) +
      '</span></h2><p class="wk"><b>' +
      escapeHtml(viewedProject.stat) +
      "</b> " +
      escapeHtml(viewedProject.statLabel) +
      '</p><p class="gtx">' +
      escapeHtml(viewedProject.summary) +
      "</p>" +
      (viewedProject.role
        ? "<h3>" + t("Qué hice yo") + '</h3><p class="gtx">' + escapeHtml(viewedProject.role) + "</p>"
        : "") +
      '<ul class="wst">' +
      viewedProject.stack.map((s) => "<li>" + escapeHtml(s) + "</li>").join("") +
      "</ul>" +
      '<p class="wl">' +
      viewedProject.links.map((l) => '<a href="' + escapeHtml(l.url) + '">' + escapeHtml(l.label) + "</a>").join("") +
      "</p>";
    showScreenshot(0);
    if (!viewer.open) viewer.showModal();
  }
  wall.addEventListener("click", (e) => {
    if (e.target.closest(".wl a")) return;
    const c = e.target.closest(".wc");
    if (c) openProject(c.id.slice(2));
  });
  viewer.addEventListener("click", (e) => {
    if (e.target.closest(".gprev")) showScreenshot(screenshotIndex - 1);
    else if (e.target.closest(".gnext")) showScreenshot(screenshotIndex + 1);
    else if (e.target.closest(".gthumbs button")) showScreenshot(+e.target.closest("button").dataset.k);
    else if (e.target.closest(".gx") || e.target === viewer) viewer.close();
  });
  viewer.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") showScreenshot(screenshotIndex - 1);
    else if (e.key === "ArrowRight") showScreenshot(screenshotIndex + 1);
  });
  addEventListener("themechange", () => {
    if (viewer.open) {
      viewer.querySelectorAll(".gthumbs img").forEach((im, k) => {
        im.src = forTheme(screenshotsOf(viewedProject)[k]).thumbnail;
      });
      showScreenshot(screenshotIndex);
    }
  });

  /* un enlace a #p-id (como los del recorrido) en el muro lleva a su tarjeta */
  function showCardFromHash() {
    const m = /^#p-([a-z0-9-]+)$/.exec(location.hash);
    if (!m) return;
    const c = $("#w-" + m[1]);
    if (!c) return;
    areaFilter = "all";
    originFilter = "all";
    applyFilters();
    setTimeout(() => {
      goTo(c, 90);
      c.classList.remove("hit");
      void c.offsetWidth;
      c.classList.add("hit");
    }, 80);
  }
  addEventListener("hashchange", showCardFromHash);
  if (location.hash) setTimeout(showCardFromHash, 120);
}
initProjectWall();
