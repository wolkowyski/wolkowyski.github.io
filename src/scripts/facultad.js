import { $, esc, RM } from "./core.js";
import { t, tf, lang } from "./i18n.js";
import { TOPO } from "./topo.js";

// Facultad: the 36 subjects of the 2023 plan, their prerequisites and areas, year by year.
(function () {
  const S = [
      [1, "Análisis Matemático I", 1, 0, [], []],
      [2, "Álgebra y Geometría Analítica", 1, 0, [], []],
      [3, "Física I", 1, 0, [], []],
      [4, "Inglés I", 1, 0, [], []],
      [5, "Lógica y Estructuras Discretas", 1, 0, [], []],
      [6, "Algoritmos y Estructuras de Datos", 1, 0, [], []],
      [7, "Arquitectura de Computadoras", 1, 0, [], []],
      [8, "Sistemas y Procesos de Negocio", 1, 0, [], []],
      [9, "Análisis Matemático II", 2, 0, [1, 2], []],
      [10, "Física II", 2, 0, [1, 3], []],
      [11, "Ingeniería y Sociedad", 2, 0, [], []],
      [12, "Inglés II", 2, 0, [4], []],
      [13, "Sintaxis y Semántica de los Lenguajes", 2, 0, [5, 6], []],
      [14, "Paradigmas de Programación", 2, 0, [5, 6], []],
      [15, "Sistemas Operativos", 2, 0, [7], []],
      [16, "Análisis de Sistemas de Información", 2, 1, [6, 8], []],
      [17, "Probabilidad y Estadística", 3, 0, [1, 2], []],
      [18, "Economía", 3, 0, [], [1, 2]],
      [19, "Bases de Datos", 3, 0, [13, 16], [5, 6]],
      [20, "Desarrollo de Software", 3, 0, [14, 16], [5, 6]],
      [21, "Comunicación de Datos", 3, 0, [], [3, 7]],
      [22, "Análisis Numérico", 3, 0, [9], [1, 2]],
      [23, "Diseño de Sistemas de Información", 3, 1, [14, 16], [4, 6, 8]],
      [24, "Legislación", 4, 0, [11], []],
      [25, "Ingeniería y Calidad de Software", 4, 0, [19, 20, 23], [13, 14]],
      [26, "Redes de Datos", 4, 0, [15, 21], []],
      [27, "Investigación Operativa", 4, 0, [17, 22], []],
      [28, "Simulación", 4, 0, [17], [9]],
      [29, "Tecnologías para la automatización", 4, 0, [10, 22], [9]],
      [30, "Administración de Sistemas de Información", 4, 1, [18, 23], [16]],
      [31, "Inteligencia Artificial", 5, 0, [28], [17, 22]],
      [32, "Ciencia de Datos", 5, 0, [28], [17, 19]],
      [33, "Sistemas de Gestión", 5, 0, [18, 27], [23]],
      [34, "Gestión Gerencial", 5, 0, [24, 30], [18]],
      [35, "Seguridad en los Sistemas de Información", 5, 0, [26, 30], [20, 21]],
      [36, "Proyecto Final", 5, 1, [25, 26, 30], [12, 20, 23]],
    ],
    PROJ = {
      6: [
        [
          "Archivo de la materia y un visualizador de listas",
          2023,
          "https://github.com/wolkowyski/algoritmos-y-estructuras-de-datos",
        ],
      ],
      14: [
        ["La Conquista, juego de trivia en Pharo", 2024, "https://github.com/wolkowyski/la-conquista-pharo"],
        [
          "Ejercicios de programación funcional y lógica en Haskell y Prolog",
          2024,
          "https://github.com/wolkowyski/paradigmas-haskell-prolog",
        ],
      ],
      13: [
        ["Intérprete JSON con PLY que traduce a HTML", 2024, "https://github.com/wolkowyski/TPI-SSL-2024"],
        ["Lexer, parser LALR y traductor a HTML para JSON", 2025, "https://github.com/wolkowyski/TPI-SSL-2025"],
      ],
      16: [
        [
          "EcoSys Vitales, requisitos de una residencia geriátrica",
          2024,
          "https://github.com/wolkowyski/ecosys-vitales",
        ],
        ["SquatGym, requisitos de un gimnasio", 2025, "https://github.com/wolkowyski/squatgym-manager"],
      ],
      15: [
        [
          "KernelFlow, simulador de memoria y planificación de CPU",
          2026,
          "https://github.com/wolkowyski/KernelFlow-SO-Grupo15",
        ],
      ],
      19: [
        [
          "Ejercicios de SQL y álgebra relacional, en SQLite y PostgreSQL",
          2026,
          "https://github.com/wolkowyski/bases-de-datos-sql",
        ],
      ],
      20: [
        [
          "Demo de idempotencia y concurrencia, y el TPI de la materia",
          2026,
          "https://github.com/wolkowyski/demo-idempotencia-concurrencia",
        ],
      ],
      23: [
        [
          "Diseño de SquatGym: casos de uso, arquitectura y patrón State",
          2026,
          "https://github.com/wolkowyski/squatgym-manager/tree/main/docs/diseno-2026",
        ],
        ["Diagramas de las prácticas", 2026, "https://github.com/wolkowyski/diseno-de-sistemas-2026"],
        ["Prototipo navegable de SquatGym", 2026, "https://github.com/wolkowyski/SquatGym"],
      ],
    },
    YEARS = [2023, 2024, 2025, 2026, 2027];
  const map = $("#umap"),
    svg = $("#ulines"),
    det = $("#udet"),
    yrs = $("#uyears"),
    cap = $("#ucap"),
    pbtn = $("#uplay");
  const by = {};
  S.forEach((s) => (by[s[0]] = s));
  /* áreas del diseño curricular (Ordenanza 1877), con sus horas */
  const AREAS = [
    ["mat", "Matemática", 432, "#2f4fa8", [1, 2, 9, 17]],
    ["fis", "Física", 240, "#3f8a9a", [3, 10]],
    ["soc", "Ciencias Sociales", 168, "#9a7b2c", [11, 18, 24]],
    ["idi", "Idiomas", 96, "#b0603a", [4, 12]],
    ["dev", "Desarrollo de Software", 648, "#6b3a8a", [5, 6, 13, 14, 19, 20, 25]],
    ["ccd", "Computación y Comunicación de Datos", 384, "#8c3a2e", [7, 15, 21, 26]],
    ["gin", "Gestión Ingenieril", 240, "#5d6b22", [33, 34, 35]],
    ["sin", "Sistemas Inteligentes", 456, "#b04a78", [22, 27, 28, 29, 31, 32]],
    ["sis", "Sistemas de Información", 648, "#1f6b4c", [8, 16, 23, 30, 36]],
  ];
  /* English: names and project titles are written in Spanish and translated once here. */
  if (lang !== "es") {
    S.forEach((s) => (s[1] = t(s[1])));
    AREAS.forEach((a) => (a[1] = t(a[1])));
    for (const k in PROJ) PROJ[k].forEach((p) => (p[0] = t(p[0])));
  }
  const areaOf = {};
  AREAS.forEach((a) => a[4].forEach((n) => (areaOf[n] = a)));
  const down = {};
  S.forEach((s) => [...s[4], ...s[5]].forEach((p) => (down[p] = down[p] || []).push(s[0])));
  let yr = 2026,
    sel = 0,
    timer = 0;
  map.insertAdjacentHTML(
    "beforeend",
    [1, 2, 3, 4, 5]
      .map(
        (y) =>
          '<div class="ucol"><h3>' +
          tf("{n}.º año", { n: y }) +
          "</h3><ol>" +
          S.filter((s) => s[2] === y)
            .map(
              (s) =>
                '<li><button type="button" class="ucell' +
                (s[3] ? " ig" : "") +
                (PROJ[s[0]] ? " gh" : "") +
                '" data-n="' +
                s[0] +
                '" style="--a:' +
                areaOf[s[0]][3] +
                '">' +
                esc(s[1]) +
                (PROJ[s[0]] ? '<span class="gh" aria-label="' + t(", con proyecto") + '">GH</span>' : "") +
                "</button></li>",
            )
            .join("") +
          "</ol></div>",
      )
      .join(""),
  );
  yrs.innerHTML = YEARS.map(
    (y) =>
      '<button type="button" data-y="' +
      y +
      '" aria-pressed="false">' +
      (y - 2022) +
      ".º<small>" +
      y +
      "</small></button>",
  ).join("");
  const uarea = $("#uarea"),
    uview = $("#uview"),
    u3 = map.closest(".u3");
  let afoc = "";
  uarea.innerHTML =
    '<div class="uabar" aria-hidden="true">' +
    AREAS.map((a) => '<i style="--a:' + a[3] + ";flex:" + a[2] + ' 1 0"></i>').join("") +
    '</div><div class="uachips" role="group" aria-label="' +
    t("Filtrar por área") +
    '">' +
    AREAS.map(
      (a) =>
        '<button type="button" data-a="' +
        a[0] +
        '" aria-pressed="false" style="--a:' +
        a[3] +
        '">' +
        esc(a[1]) +
        "<small>" +
        a[2] +
        " h</small></button>",
    ).join("") +
    '</div><p class="uanote">' +
    t(
      "Son 3.312 horas en nueve áreas. Desarrollo de Software tiene 648, lo mismo que Sistemas de Información, y Matemática, Física y Ciencias Sociales suman 840.",
    ) +
    "</p>";
  function setArea(k) {
    afoc = afoc === k ? "" : k;
    map.classList.toggle("afoc", !!afoc);
    uarea.querySelectorAll("[data-a]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.a === afoc));
    map
      .querySelectorAll(".ucell")
      .forEach((c) => c.classList.toggle("ain", !!afoc && areaOf[+c.dataset.n][0] === afoc));
  }
  uarea.addEventListener("click", (e) => {
    const b = e.target.closest("[data-a]");
    if (b) setArea(b.dataset.a);
  });
  function setView(v) {
    const ar = v === "area";
    stop();
    map.classList.toggle("byarea", ar);
    uarea.classList.toggle("on", ar);
    u3.classList.toggle("areas", ar);
    uview.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.uv === v));
    yrs.hidden = ar;
    pbtn.hidden = ar;
    cap.hidden = ar;
    if (!ar && afoc) setArea(afoc);
  }
  uview.addEventListener("click", (e) => {
    const b = e.target.closest("[data-uv]");
    if (b) setView(b.dataset.uv);
  });
  const cell = (n) => map.querySelector('[data-n="' + n + '"]');
  /* año a año según el plan: lo anterior al año elegido ya pasó, el elegido es el que toca */
  function stateAt(n, y) {
    const l = by[n][2],
      cy = y - 2022;
    return l < cy ? "c" : l === cy ? "p" : "0";
  }
  function lines() {
    const R = map.getBoundingClientRect();
    let h = "";
    for (const s of S)
      for (const [kind, arr] of [
        ["c", s[4]],
        ["r", s[5]],
      ])
        for (const p of arr) {
          const a = cell(p).getBoundingClientRect(),
            b = cell(s[0]).getBoundingClientRect();
          const x1 = a.right - R.left,
            y1 = a.top + a.height / 2 - R.top,
            x2 = b.left - R.left,
            y2 = b.top + b.height / 2 - R.top,
            dx = Math.max(16, (x2 - x1) * 0.45);
          h +=
            '<path class="' +
            kind +
            '" data-f="' +
            p +
            '" data-t="' +
            s[0] +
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
    svg.innerHTML = h;
    if (sel) mark(sel);
  }
  function anc(n, acc) {
    for (const p of [...by[n][4], ...by[n][5]])
      if (!acc.has(p)) {
        acc.add(p);
        anc(p, acc);
      }
    return acc;
  }
  function des(n, acc) {
    for (const d of down[n] || [])
      if (!acc.has(d)) {
        acc.add(d);
        des(d, acc);
      }
    return acc;
  }
  function mark(n) {
    const up = n ? anc(n, new Set()) : new Set(),
      dn = n ? des(n, new Set()) : new Set(),
      rm = RM();
    map.classList.toggle("sel", !!n);
    map.querySelectorAll(".ucell").forEach((c) => {
      const k = +c.dataset.n;
      c.classList.toggle("me", k === n);
      c.classList.toggle("up", up.has(k));
      c.classList.toggle("dn", dn.has(k));
    });
    svg.querySelectorAll("path").forEach((p) => {
      const f = +p.dataset.f,
        t = +p.dataset.t;
      const u = t === n || (up.has(t) && up.has(f)),
        d = f === n || (dn.has(f) && dn.has(t));
      p.classList.toggle("hu", !!n && u);
      p.classList.toggle("hd", !!n && d && !u);
      p.classList.toggle("flow", !!n && (u || d) && !rm);
    });
  }
  const names = (a) => (a.length ? a.map((n) => by[n][1]).join(", ") : t("Ninguna"));
  function detail(n) {
    if (!n) {
      det.innerHTML =
        "<h3>" +
        t("Elegí una materia") +
        '</h3><p class="hint" style="margin-top:8px">' +
        t("Vas a ver qué correlativas pide, qué habilita, su área y qué proyecto hice en ella, si hay.") +
        "</p>";
      return;
    }
    const s = by[n],
      st = stateAt(n, yr),
      a = areaOf[n];
    const txt = t({ c: "Anterior al año elegido.", p: "Es del año elegido.", 0: "Viene más adelante en el plan." }[st]);
    const pr = PROJ[n] || [];
    det.innerHTML =
      "<h3>" +
      esc(s[1]) +
      '</h3><p class="uy">' +
      tf("{n}.º año del plan, {y}", { n: s[2], y: 2022 + s[2] }) +
      (s[3] ? t(", integradora") : "") +
      '</p><p class="ust"><i class="sw st-' +
      st +
      '"></i><span>' +
      txt +
      '</span></p><p class="ust"><i style="background:' +
      a[3] +
      '"></i><span>' +
      esc(a[1]) +
      "</span></p><dl><dt>" +
      t("Para cursarla, cursadas") +
      "</dt><dd>" +
      esc(names(s[4])) +
      "</dd><dt>" +
      t("Y con el final aprobado") +
      "</dt><dd>" +
      esc(names(s[5])) +
      "</dd><dt>" +
      t("Habilita") +
      "</dt><dd>" +
      esc(names(down[n] || [])) +
      "</dd></dl>" +
      (pr.length
        ? '<ul class="uproj">' +
          pr
            .map(
              (p) =>
                '<li><a href="' +
                p[2] +
                '">' +
                esc(p[0]) +
                '</a> <span style="color:var(--gr)">' +
                p[1] +
                "</span></li>",
            )
            .join("") +
          "</ul>"
        : "");
  }
  function setYear(y, anim) {
    const prev = yr;
    yr = y;
    let k = 0,
      c = 0;
    yrs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.y === y));
    for (const s of S) {
      const el = cell(s[0]),
        st = stateAt(s[0], y),
        was = stateAt(s[0], prev);
      el.classList.remove("st-0", "st-c", "st-p", "st-x");
      el.classList.add("st-" + st);
      if (st !== "0") c++;
      if (anim && st !== was && !RM()) {
        el.classList.remove("pop");
        void el.offsetWidth;
        el.style.setProperty("--k", k++);
        el.classList.add("pop");
      }
    }
    $("#uCount").textContent = c;
    $("#uCountL").textContent = y < 2023 ? t("materias del plan") : tf("materias hasta {n}.º año", { n: y - 2022 });
    cap.textContent = y === 2026 ? t("Acá estoy ahora: 4.º año.") : y === 2027 ? t("5.º año, el último del plan.") : "";
    if (sel) detail(sel);
  }
  function stop() {
    clearTimeout(timer);
    timer = 0;
    pbtn.setAttribute("aria-pressed", "false");
    pbtn.querySelector("span").textContent = t("Reproducir");
  }
  function play() {
    if (map.classList.contains("byarea")) setView("year");
    stop();
    if (RM()) {
      setYear(2026, false);
      return;
    }
    pbtn.setAttribute("aria-pressed", "true");
    pbtn.querySelector("span").textContent = t("Reproduciendo");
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
  yrs.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) {
      stop();
      setYear(+b.dataset.y, true);
    }
  });
  pbtn.addEventListener("click", () => (timer ? stop() : play()));
  /* en el celular el detalle se abre debajo de la materia tocada, no arriba de la lista */
  const home = det.parentNode,
    one = matchMedia("(max-width:640px)"),
    slot = document.createElement("li");
  slot.className = "uslot";
  function place() {
    if (one.matches && sel) {
      cell(sel).closest("li").after(slot);
      slot.appendChild(det);
    } else if (det.parentNode !== home) {
      home.appendChild(det);
      slot.remove();
    }
    if (sel && !one.matches && matchMedia("(max-width:860px)").matches && det.getBoundingClientRect().top < 0)
      det.scrollIntoView({ block: "start", behavior: RM() ? "auto" : "smooth" });
  }
  one.addEventListener("change", place);
  map.addEventListener("click", (e) => {
    const b = e.target.closest(".ucell");
    if (!b) return;
    if (timer) {
      stop();
      setYear(2026, false);
    }
    const n = +b.dataset.n;
    sel = sel === n ? 0 : n;
    mark(sel);
    detail(sel);
    place();
  });
  map.addEventListener("pointerover", (e) => {
    const b = e.target.closest(".ucell");
    if (b && !sel && e.pointerType === "mouse") {
      mark(+b.dataset.n);
      detail(+b.dataset.n);
    }
  });
  map.addEventListener("pointerout", (e) => {
    const b = e.target.closest(".ucell");
    if (b && !sel && e.pointerType === "mouse" && !b.contains(e.relatedTarget)) {
      mark(0);
      detail(0);
    }
  });
  map.addEventListener("focusin", (e) => {
    const b = e.target.closest(".ucell");
    if (b && !sel) {
      mark(+b.dataset.n);
      detail(+b.dataset.n);
    }
  });
  new ResizeObserver(() => requestAnimationFrame(lines)).observe(map);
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
  ).observe(map);
  return { play, setYear, year: () => yr };
})();
TOPO($("#utopo"), ["#1f6b4c", "#2f7a57", "#5d6b22"], 0.8);
