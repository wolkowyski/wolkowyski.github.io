import { $, esc, RM } from "./core.js";
import { t, tf } from "./i18n.js";
import { TOPO } from "./topo.js";
import { pageData } from "./page-data.js";

// Facultad: the 36 subjects of the 2023 plan, their prerequisites and areas, year by year (src/data/subjects.json).
(function () {
  const { areas: AREAS, subjects: S } = pageData.university,
    YEARS = [2023, 2024, 2025, 2026, 2027];
  const map = $("#umap"),
    svg = $("#ulines"),
    det = $("#udet"),
    yrs = $("#uyears"),
    cap = $("#ucap"),
    pbtn = $("#uplay");
  const by = {};
  S.forEach((s) => (by[s.number] = s));
  const areaOf = {};
  S.forEach((s) => (areaOf[s.number] = AREAS.find((a) => a.id === s.area)));
  const down = {};
  S.forEach((s) =>
    [...s.requires.taken, ...s.requires.passed].forEach((p) => (down[p] = down[p] || []).push(s.number)),
  );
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
          S.filter((s) => s.year === y)
            .map(
              (s) =>
                '<li><button type="button" class="ucell' +
                (s.integrator ? " ig" : "") +
                (s.projects ? " gh" : "") +
                '" data-n="' +
                s.number +
                '" style="--a:' +
                areaOf[s.number].color +
                '">' +
                esc(s.name) +
                (s.projects ? '<span class="gh" aria-label="' + t(", con proyecto") + '">GH</span>' : "") +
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
        esc(a.name) +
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
    afoc = afoc === k ? "" : k;
    map.classList.toggle("afoc", !!afoc);
    uarea.querySelectorAll("[data-a]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.a === afoc));
    map
      .querySelectorAll(".ucell")
      .forEach((c) => c.classList.toggle("ain", !!afoc && areaOf[+c.dataset.n].id === afoc));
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
    const l = by[n].year,
      cy = y - 2022;
    return l < cy ? "c" : l === cy ? "p" : "0";
  }
  function lines() {
    const R = map.getBoundingClientRect();
    let h = "";
    for (const s of S)
      for (const [kind, arr] of [
        ["c", s.requires.taken],
        ["r", s.requires.passed],
      ])
        for (const p of arr) {
          const a = cell(p).getBoundingClientRect(),
            b = cell(s.number).getBoundingClientRect();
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
    svg.innerHTML = h;
    if (sel) mark(sel);
  }
  function anc(n, acc) {
    for (const p of [...by[n].requires.taken, ...by[n].requires.passed])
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
  const names = (a) => (a.length ? a.map((n) => by[n].name).join(", ") : t("Ninguna"));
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
    const pr = s.projects || [];
    det.innerHTML =
      "<h3>" +
      esc(s.name) +
      '</h3><p class="uy">' +
      tf("{n}.º año del plan, {y}", { n: s.year, y: 2022 + s.year }) +
      (s.integrator ? t(", integradora") : "") +
      '</p><p class="ust"><i class="sw st-' +
      st +
      '"></i><span>' +
      txt +
      '</span></p><p class="ust"><i style="background:' +
      a.color +
      '"></i><span>' +
      esc(a.name) +
      "</span></p><dl><dt>" +
      t("Para cursarla, cursadas") +
      "</dt><dd>" +
      esc(names(s.requires.taken)) +
      "</dd><dt>" +
      t("Y con el final aprobado") +
      "</dt><dd>" +
      esc(names(s.requires.passed)) +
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
                p.url +
                '">' +
                esc(p.title) +
                '</a> <span style="color:var(--gr)">' +
                p.year +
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
      const el = cell(s.number),
        st = stateAt(s.number, y),
        was = stateAt(s.number, prev);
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
