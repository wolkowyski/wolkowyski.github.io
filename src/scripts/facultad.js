import { $, escapeHtml, prefersReducedMotion } from "./core.js";
import { t, tf } from "./i18n.js";
import { drawTopography } from "./topo.js";
import { pageData } from "./page-data.js";

// Facultad: the 36 subjects of the 2023 plan, their prerequisites and areas, year by year (src/data/subjects.json).
(function () {
  const { areas: AREAS, subjects: SUBJECTS } = pageData.university,
    YEARS = [2023, 2024, 2025, 2026, 2027];
  const planEl = $("#umap"),
    linesSvg = $("#ulines"),
    detailEl = $("#udet"),
    yearButtons = $("#uyears"),
    yearCaption = $("#ucap"),
    playButton = $("#uplay");
  const subjectByNumber = {};
  SUBJECTS.forEach((s) => (subjectByNumber[s.number] = s));
  const areaOfSubject = {};
  SUBJECTS.forEach((s) => (areaOfSubject[s.number] = AREAS.find((a) => a.id === s.area)));
  const unlocks = {};
  SUBJECTS.forEach((s) =>
    [...s.requires.taken, ...s.requires.passed].forEach((p) => (unlocks[p] = unlocks[p] || []).push(s.number)),
  );
  let selectedYear = 2026,
    selectedSubject = 0,
    timer = 0;
  planEl.insertAdjacentHTML(
    "beforeend",
    [1, 2, 3, 4, 5]
      .map(
        (y) =>
          '<div class="ucol"><h2>' +
          tf("{n}.º año", { n: y }) +
          "</h2><ol>" +
          SUBJECTS.filter((s) => s.year === y)
            .map(
              (s) =>
                '<li><button type="button" class="ucell' +
                (s.integrator ? " ig" : "") +
                (s.projects ? " gh" : "") +
                '" data-n="' +
                s.number +
                '" style="--a:' +
                areaOfSubject[s.number].color +
                '">' +
                escapeHtml(s.name) +
                (s.projects ? '<span class="gh" aria-label="' + t(", con proyecto") + '">GH</span>' : "") +
                "</button></li>",
            )
            .join("") +
          "</ol></div>",
      )
      .join(""),
  );
  yearButtons.innerHTML = YEARS.map(
    (y) =>
      '<button type="button" data-y="' +
      y +
      '" aria-pressed="false">' +
      (y - 2022) +
      ".º<small>" +
      y +
      "</small></button>",
  ).join("");
  const areaPanel = $("#uarea"),
    viewSwitch = $("#uview"),
    planSection = planEl.closest(".u3");
  let focusedArea = "";
  areaPanel.innerHTML =
    '<div class="uabar" aria-hidden="true">' +
    AREAS.map((a) => '<i style="--a:' + a.color + ";flex:" + a.hours + ' 1 0"></i>').join("") +
    '</div><div class="uachips" role="group" aria-label="' +
    t("Filtrar por área") +
    '">' +
    AREAS.map(
      (a) =>
        '<button type="button" data-a="' +
        a.id +
        '" aria-pressed="false" style="--a:' +
        a.color +
        '">' +
        escapeHtml(a.name) +
        "<small>" +
        a.hours +
        " h</small></button>",
    ).join("") +
    '</div><p class="uanote">' +
    t(
      "Son 3.312 horas en nueve áreas. Desarrollo de Software tiene 648, lo mismo que Sistemas de Información, y Matemática, Física y Ciencias Sociales suman 840.",
    ) +
    "</p>";
  function setArea(k) {
    focusedArea = focusedArea === k ? "" : k;
    planEl.classList.toggle("afoc", !!focusedArea);
    areaPanel.querySelectorAll("[data-a]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.a === focusedArea));
    planEl
      .querySelectorAll(".ucell")
      .forEach((c) => c.classList.toggle("ain", !!focusedArea && areaOfSubject[+c.dataset.n].id === focusedArea));
  }
  areaPanel.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (b) setArea(b.dataset.a);
  });
  function setView(v) {
    const byArea = v === "area";
    stop();
    planEl.classList.toggle("byarea", byArea);
    areaPanel.classList.toggle("on", byArea);
    planSection.classList.toggle("areas", byArea);
    viewSwitch.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.uv === v));
    yearButtons.hidden = byArea;
    playButton.hidden = byArea;
    yearCaption.hidden = byArea;
    if (!byArea && focusedArea) setArea(focusedArea);
  }
  viewSwitch.addEventListener("click", (e) => {
    const b = e.target.closest("[data-uv]");
    if (b) setView(b.dataset.uv);
  });
  const cell = (n) => planEl.querySelector('[data-n="' + n + '"]');
  /* año a año según el plan: lo anterior al año elegido ya pasó, el elegido es el que toca */
  function stateAt(n, y) {
    const l = subjectByNumber[n].year,
      cy = y - 2022;
    return l < cy ? "c" : l === cy ? "p" : "0";
  }
  function lines() {
    const planRect = planEl.getBoundingClientRect();
    let paths = "";
    for (const s of SUBJECTS)
      for (const [kind, arr] of [
        ["c", s.requires.taken],
        ["r", s.requires.passed],
      ])
        for (const p of arr) {
          const a = cell(p).getBoundingClientRect(),
            b = cell(s.number).getBoundingClientRect();
          const x1 = a.right - planRect.left,
            y1 = a.top + a.height / 2 - planRect.top,
            x2 = b.left - planRect.left,
            y2 = b.top + b.height / 2 - planRect.top,
            dx = Math.max(16, (x2 - x1) * 0.45);
          paths +=
            '<path class="' +
            kind +
            '" data-f="' +
            p +
            '" data-t="' +
            s.number +
            '" d="M' +
            x1.toFixed(1) +
            " " +
            y1.toFixed(1) +
            "C" +
            (x1 + dx).toFixed(1) +
            " " +
            y1.toFixed(1) +
            " " +
            (x2 - dx).toFixed(1) +
            " " +
            y2.toFixed(1) +
            " " +
            x2.toFixed(1) +
            " " +
            y2.toFixed(1) +
            '"/>';
        }
    linesSvg.innerHTML = paths;
    if (selectedSubject) highlightChain(selectedSubject);
  }
  function prerequisitesOf(n, acc) {
    for (const p of [...subjectByNumber[n].requires.taken, ...subjectByNumber[n].requires.passed])
      if (!acc.has(p)) {
        acc.add(p);
        prerequisitesOf(p, acc);
      }
    return acc;
  }
  function unlockedBy(n, acc) {
    for (const d of unlocks[n] || [])
      if (!acc.has(d)) {
        acc.add(d);
        unlockedBy(d, acc);
      }
    return acc;
  }
  function highlightChain(n) {
    const before = n ? prerequisitesOf(n, new Set()) : new Set(),
      after = n ? unlockedBy(n, new Set()) : new Set(),
      reduced = prefersReducedMotion();
    planEl.classList.toggle("sel", !!n);
    planEl.querySelectorAll(".ucell").forEach((c) => {
      const k = +c.dataset.n;
      c.classList.toggle("me", k === n);
      c.classList.toggle("up", before.has(k));
      c.classList.toggle("dn", after.has(k));
    });
    linesSvg.querySelectorAll("path").forEach((p) => {
      const from = +p.dataset.f,
        to = +p.dataset.t;
      const isBefore = to === n || (before.has(to) && before.has(from)),
        isAfter = from === n || (after.has(from) && after.has(to));
      p.classList.toggle("hu", !!n && isBefore);
      p.classList.toggle("hd", !!n && isAfter && !isBefore);
      p.classList.toggle("flow", !!n && (isBefore || isAfter) && !reduced);
    });
  }
  const names = (a) => (a.length ? a.map((n) => subjectByNumber[n].name).join(", ") : t("Ninguna"));
  function detail(n) {
    if (!n) {
      detailEl.innerHTML =
        "<h3>" +
        t("Elegí una materia") +
        '</h3><p class="hint" style="margin-top:8px">' +
        t("Vas a ver qué correlativas pide, qué habilita, su área y qué proyecto hice en ella, si hay.") +
        "</p>";
      return;
    }
    const s = subjectByNumber[n],
      st = stateAt(n, selectedYear),
      a = areaOfSubject[n];
    const stateText = t(
      { c: "Anterior al año elegido.", p: "Es del año elegido.", 0: "Viene más adelante en el plan." }[st],
    );
    const projects = s.projects || [];
    detailEl.innerHTML =
      "<h3>" +
      escapeHtml(s.name) +
      '</h3><p class="uy">' +
      tf("{n}.º año del plan, {y}", { n: s.year, y: 2022 + s.year }) +
      (s.integrator ? t(", integradora") : "") +
      '</p><p class="ust"><i class="sw st-' +
      st +
      '"></i><span>' +
      stateText +
      '</span></p><p class="ust"><i style="background:' +
      a.color +
      '"></i><span>' +
      escapeHtml(a.name) +
      "</span></p><dl><dt>" +
      t("Para cursarla, cursadas") +
      "</dt><dd>" +
      escapeHtml(names(s.requires.taken)) +
      "</dd><dt>" +
      t("Y con el final aprobado") +
      "</dt><dd>" +
      escapeHtml(names(s.requires.passed)) +
      "</dd><dt>" +
      t("Habilita") +
      "</dt><dd>" +
      escapeHtml(names(unlocks[n] || [])) +
      "</dd></dl>" +
      (projects.length
        ? '<ul class="uproj">' +
          projects
            .map(
              (p) =>
                '<li><a href="' +
                p.url +
                '">' +
                escapeHtml(p.title) +
                '</a> <span style="color:var(--gr)">' +
                p.year +
                "</span></li>",
            )
            .join("") +
          "</ul>"
        : "");
  }
  function setYear(y, anim) {
    const prev = selectedYear;
    selectedYear = y;
    let k = 0,
      c = 0;
    yearButtons.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.y === y));
    for (const s of SUBJECTS) {
      const el = cell(s.number),
        st = stateAt(s.number, y),
        was = stateAt(s.number, prev);
      el.classList.remove("st-0", "st-c", "st-p", "st-x");
      el.classList.add("st-" + st);
      if (st !== "0") c++;
      if (anim && st !== was && !prefersReducedMotion()) {
        el.classList.remove("pop");
        void el.offsetWidth;
        el.style.setProperty("--k", k++);
        el.classList.add("pop");
      }
    }
    $("#uCount").textContent = c;
    $("#uCountL").textContent = y < 2023 ? t("materias del plan") : tf("materias hasta {n}.º año", { n: y - 2022 });
    yearCaption.textContent =
      y === 2026 ? t("Acá estoy ahora: 4.º año.") : y === 2027 ? t("5.º año, el último del plan.") : "";
    if (selectedSubject) detail(selectedSubject);
  }
  function stop() {
    clearTimeout(timer);
    timer = 0;
    playButton.setAttribute("aria-pressed", "false");
    playButton.querySelector("span").textContent = t("Reproducir");
  }
  function play() {
    if (planEl.classList.contains("byarea")) setView("year");
    stop();
    if (prefersReducedMotion()) {
      setYear(2026, false);
      return;
    }
    playButton.setAttribute("aria-pressed", "true");
    playButton.querySelector("span").textContent = t("Reproduciendo");
    let i = 0;
    setYear(2022, false);
    const step = () => {
      setYear(YEARS[i], true);
      i++;
      if (i < YEARS.length) timer = setTimeout(step, 1100);
      else
        timer = setTimeout(() => {
          setYear(2026, true);
          stop();
        }, 1300);
    };
    timer = setTimeout(step, 250);
  }
  yearButtons.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) {
      stop();
      setYear(+b.dataset.y, true);
    }
  });
  playButton.addEventListener("click", () => (timer ? stop() : play()));
  /* en el celular el detalle se abre debajo de la materia tocada, no arriba de la lista */
  const detailHome = detailEl.parentNode,
    narrowScreen = matchMedia("(max-width:640px)"),
    detailSlot = document.createElement("li");
  detailSlot.className = "uslot";
  function placeDetail() {
    if (narrowScreen.matches && selectedSubject) {
      cell(selectedSubject).closest("li").after(detailSlot);
      detailSlot.appendChild(detailEl);
    } else if (detailEl.parentNode !== detailHome) {
      detailHome.appendChild(detailEl);
      detailSlot.remove();
    }
    if (
      selectedSubject &&
      !narrowScreen.matches &&
      matchMedia("(max-width:860px)").matches &&
      detailEl.getBoundingClientRect().top < 0
    )
      detailEl.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }
  narrowScreen.addEventListener("change", placeDetail);
  planEl.addEventListener("click", (e) => {
    const b = e.target.closest(".ucell");
    if (!b) return;
    if (timer) {
      stop();
      setYear(2026, false);
    }
    const n = +b.dataset.n;
    selectedSubject = selectedSubject === n ? 0 : n;
    highlightChain(selectedSubject);
    detail(selectedSubject);
    placeDetail();
  });
  planEl.addEventListener("pointerover", (e) => {
    const b = e.target.closest(".ucell");
    if (b && !selectedSubject && e.pointerType === "mouse") {
      highlightChain(+b.dataset.n);
      detail(+b.dataset.n);
    }
  });
  planEl.addEventListener("pointerout", (e) => {
    const b = e.target.closest(".ucell");
    if (b && !selectedSubject && e.pointerType === "mouse" && !b.contains(e.relatedTarget)) {
      highlightChain(0);
      detail(0);
    }
  });
  planEl.addEventListener("focusin", (e) => {
    const b = e.target.closest(".ucell");
    if (b && !selectedSubject) {
      highlightChain(+b.dataset.n);
      detail(+b.dataset.n);
    }
  });
  new ResizeObserver(() => requestAnimationFrame(lines)).observe(planEl);
  setYear(2026, false);
  detail(0);
  requestAnimationFrame(lines);
  let seen = false;
  new IntersectionObserver(
    (es) => {
      for (const e of es)
        if (e.isIntersecting && !seen) {
          seen = true;
          play();
        }
    },
    { threshold: 0.35 },
  ).observe(planEl);
  return { play, setYear, year: () => selectedYear };
})();
drawTopography($("#utopo"), ["#1f6b4c", "#2f7a57", "#5d6b22"], 0.8);
