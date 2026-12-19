import { $, esc, RM, vt, goTo } from "./core.js";
import { t, tf, lang, href } from "./i18n.js";
import { C, NODES, ALL, ico } from "./projects-data.js";

// Sobre mí, Proyectos y Contacto: el muro y la galería de proyectos, y el contacto.
/* ================= PROYECTOS ================= */
(function () {
  const wall = $("#wall");
  if (!wall || typeof NODES === "undefined") return;
  const GL = { sy: "#db6659", be: "#6b8fff", un: "#a3c75c", fe: "#c285eb" };
  const ORIG = (p) => (/^(Facultad|University)/.test(p.o) ? "fac" : /^FlyRank/.test(p.o) ? "fly" : "own");
  const en = lang === "en";
  /* la captura principal de cada proyecto (la del README); Inventario tiene una clara y una oscura que siguen el tema */
  const SHOT = {
    competitor: "competitor-watch.webp",
    numa: en ? "numa-monitor-en.webp" : "numa-monitor-es.webp",
    ld: "light-designer.webp",
    cursada: "cursada.webp",
    squatgym: "squatgym.webp",
    vitales: "vitales.webp",
    idempotency: "idempotency.webp",
    inventario: ["inventario-claro.webp", "inventario-oscuro.webp"],
    openrgb: "openrgb.webp",
    hero: "hero.webp",
    kernelflow: "kernelflow.webp",
    bdsql: "bdsql.webp",
    listas: "listas.webp",
    ssl: "ssl.webp",
    conquista: "conquista.webp",
    aed: "aed.webp",
  };
  /* las capturas de cada README, en su orden: archivo, texto alternativo (en español, traducido con t()), ancho y alto */
  const GAL = {
    competitor: [
      ["competitor-1.webp", "Swagger UI con las rutas de ingesta, consulta y seguimiento de precios", 1600, 1438],
    ],
    numa: [
      ["numa-1.webp", "Resumen", 1000, 680],
      ["numa-2.webp", "Memoria", 1000, 680],
      ["numa-3.webp", "Historial", 1000, 680],
      ["numa-4.webp", "Topología", 1000, 680],
      ["numa-5.webp", "Estadísticas", 1000, 680],
    ],
    squatgym: [
      ["squatgym-1.webp", "Pantalla de ingreso: un socio con la cuota vencida queda bloqueado", 1440, 900],
      ["squatgym-2.webp", "Panel de gerencia", 1440, 900],
      ["squatgym-3.webp", "Ficha de socio", 1440, 900],
      ["squatgym-4.webp", "Clases", 1440, 900],
      ["squatgym-5.webp", "Kiosco", 1440, 900],
      ["squatgym-6.webp", "Máquina", 1440, 900],
    ],
    vitales: [
      [
        "vitales-1.webp",
        'Pantalla "Hoy" de la gerencia: mapa de camas, cambios clínicos para aprobar, turnos y pedidos',
        1440,
        900,
      ],
      ["vitales-2.webp", "Ficha médica", 1440, 900],
      ["vitales-3.webp", "Aprobaciones", 1440, 900],
      ["vitales-4.webp", "Cocina", 1440, 900],
      ["vitales-5.webp", "Menús", 1440, 900],
      ["vitales-6.webp", "Pedidos", 1440, 900],
    ],
    idempotency: [
      ["idempotency-1.webp", "Dos reservas para el mismo conductor", 1600, 1173],
      ["idempotency-2.webp", "Una reserva y un 409", 1600, 1194],
      ["idempotency-3.webp", "Diez barras: una crea la reserva y nueve hacen replay", 1600, 1195],
    ],
    inventario: [["inventario-1.webp", "Interfaz en tema oscuro", 850, 919]],
    openrgb: [["openrgb-1.webp", "La tira BLEDOM en OpenRGB, con sus efectos incluidos", 1084, 672]],
    ld: [
      ["ld-1.webp", "Una escena diseñada por el modelo y aplicada a la vista previa", 1280, 1200],
      ["ld-2.webp", "El mismo flujo en un celular", 375, 1346],
      ["ld-3.webp", "La página de estado: despliegue, commit, CI y modelo", 1280, 800],
    ],
    kernelflow: [
      [
        "kernelflow-1.webp",
        "Un paso de la simulación: eventos, mapa de memoria con Best-Fit, colas y uso de la CPU",
        1064,
        1057,
      ],
      ["kernelflow-2.webp", "Informe estadístico, retorno y espera por proceso y diagrama de Gantt", 1064, 876],
    ],
    bdsql: [
      ["bdsql-1.webp", "DER del hospital", 1210, 902],
      ["bdsql-2.webp", "DER de la plataforma de streaming", 1210, 615],
    ],
    listas: [
      ["listas-1.webp", "Captura del simulador", 1440, 900],
      ["listas-2.webp", "", 858, 1060],
    ],
    ssl: [
      ["ssl-1.webp", "Árbol sintáctico de un documento válido", 1116, 859],
      ["ssl-2.webp", "Tabla de tokens", 1116, 859],
      ["ssl-3.webp", "Error sintáctico con línea y columna", 1116, 859],
    ],
    conquista: [
      ["conquista-1.webp", "", 801, 600],
      ["conquista-2.webp", "", 801, 600],
    ],
    aed: [
      [
        "aed-1.webp",
        "La búsqueda binaria del ejercicio 3.7 en pseudocódigo y su versión en C compilada y ejecutada",
        1280,
        640,
      ],
    ],
  };
  const shots = (p) =>
    GAL[p.id]
      ? GAL[p.id].map((g) => ({
          src: "g/" + g[0],
          dark: p.id === "inventario" ? "g/inventario-1.webp" : null,
          light: p.id === "inventario" ? "g/inventario-1-claro.webp" : null,
          alt: g[1] ? t(g[1]) : p.t,
          w: g[2],
          h: g[3],
        }))
      : [{ src: Array.isArray(SHOT[p.id]) ? SHOT[p.id][1] : SHOT[p.id], alt: p.t }];
  const byYear = (a, b) => b.y - a.y;
  const list = ALL.slice().sort(byYear);
  /* filtros con su conteo adentro: una sola fila por criterio */
  let fa = "all",
    fo = "all";
  const cnt = { all: ALL.length, fac: 0, fly: 0, own: 0 };
  for (const p of ALL) cnt[ORIG(p)]++;
  const OL = { all: t("Todos"), fac: t("Facultad"), fly: t("Pasantía"), own: t("Propios") };
  const num = (n) => ' <b class="fn">' + n + "</b>";
  $("#wf").innerHTML =
    '<button type="button" data-fa="all" aria-pressed="true">' +
    t("Todas las áreas") +
    num(ALL.length) +
    "</button>" +
    NODES.map(
      (n) =>
        '<button type="button" data-fa="' +
        n.id +
        '" aria-pressed="false" style="--c:' +
        C[n.id] +
        ";--g:" +
        GL[n.id] +
        '"><i aria-hidden="true"></i>' +
        esc(n.short) +
        num(n.projects.length) +
        "</button>",
    ).join("");
  $("#wo").innerHTML = Object.keys(OL)
    .map(
      (k) =>
        '<button type="button" data-fo="' +
        k +
        '" aria-pressed="' +
        (k === "all") +
        '">' +
        esc(OL[k]) +
        num(cnt[k]) +
        "</button>",
    )
    .join("");

  /* tarjetas parejas: el dato que distingue al proyecto arriba, sin capturas; las capturas y el detalle se ven al abrir el proyecto */
  const card = (p) => {
    const ng = SHOT[p.id] ? shots(p).length : 0;
    return (
      '<article class="wc" id="w-' +
      p.id +
      '" data-n="' +
      p.node.id +
      '" data-o="' +
      ORIG(p) +
      '" style="--c:' +
      C[p.node.id] +
      ";--g:" +
      GL[p.node.id] +
      '">' +
      '<div class="wv num" aria-hidden="true"><b>' +
      esc(p.n) +
      "</b><span>" +
      esc(p.u) +
      "</span></div>" +
      '<div class="wb"><p class="wm"><span>' +
      esc(p.node.short) +
      "</span><span>" +
      esc(p.o) +
      "</span><span>" +
      esc(p.y) +
      "</span></p>" +
      '<h3><button type="button" class="wopen" data-p="' +
      p.id +
      '">' +
      ico(p.id) +
      "<span>" +
      esc(p.t) +
      "</span></button></h3>" +
      '<p class="wx">' +
      esc(p.x) +
      "</p>" +
      '<p class="wfoot"><span class="wsee">' +
      (ng > 1 ? tf("Ver el proyecto y sus {n} capturas", { n: ng }) : t("Ver el proyecto")) +
      "</span>" +
      '<span class="wl">' +
      p.l.map(([a, u]) => '<a href="' + esc(u) + '">' + esc(a) + "</a>").join("") +
      "</span></p></div></article>"
    );
  };
  wall.innerHTML = list.map(card).join("");
  const cards = [...wall.children];

  /* orden por año o por área; cada grupo lleva su título */
  let so = "year";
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
  const gkey = (c) => (so === "year" ? c.dataset.y : c.dataset.n);
  function order() {
    const P = (c) => ALL.find((p) => "w-" + p.id === c.id);
    const sorted = cards
      .slice()
      .sort((a, b) =>
        so === "year"
          ? byYear(P(a), P(b))
          : NODES.findIndex((n) => n.id === a.dataset.n) - NODES.findIndex((n) => n.id === b.dataset.n) ||
            byYear(P(a), P(b)),
      );
    wall.querySelectorAll(".wgh").forEach((h) => h.remove());
    let last = null;
    for (const c of sorted) {
      const k = gkey(c);
      if (k !== last) {
        const h = document.createElement("h3");
        h.className = "wgh";
        h.dataset.gk = k;
        const n = NODES.find((x) => x.id === k);
        h.innerHTML = so === "year" ? esc(k) : '<i style="--c:' + C[k] + ";--g:" + GL[k] + '"></i>' + esc(n.name);
        wall.append(h);
        last = k;
      }
      wall.append(c);
    }
    sortBox.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.so === so));
  }
  sortBox.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b && b.dataset.so !== so) {
      so = b.dataset.so;
      vt(() => {
        order();
        apply();
      });
    }
  });
  cards.forEach((c) => {
    c.dataset.y = ALL.find((p) => "w-" + p.id === c.id).y;
  });
  order();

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

  function apply() {
    let n = 0;
    for (const c of cards) {
      const on = (fa === "all" || c.dataset.n === fa) && (fo === "all" || c.dataset.o === fo);
      c.hidden = !on;
      if (on) n++;
    }
    wall.querySelectorAll(".wgh").forEach((h) => {
      h.hidden = !cards.some((c) => !c.hidden && gkey(c) === h.dataset.gk);
    });
    $("#wf")
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.fa === fa));
    $("#wo")
      .querySelectorAll("button")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.fo === fo));
    $("#wcount").textContent = n === 1 ? t("1 proyecto") : tf("{n} proyectos", { n });
    fitText();
  }
  $("#wf").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) {
      fa = b.dataset.fa;
      vt(apply);
    }
  });
  $("#wo").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) {
      fo = b.dataset.fo;
      vt(apply);
    }
  });
  apply();

  /* el proyecto abierto: capturas de su README a la izquierda y todo el detalle a la derecha */
  const box = document.createElement("dialog");
  box.className = "gbox";
  box.innerHTML =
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
  document.body.append(box);
  let gp = null,
    gi = 0;
  const dark = () => document.documentElement.dataset.theme === "dark";
  const srcOf = (s) => href("/img/" + (s.dark ? (dark() ? s.dark : s.light) : s.src));
  function show(i) {
    const S = shots(gp);
    gi = (i + S.length) % S.length;
    const s = S[gi];
    const im = box.querySelector(".gfig img");
    im.classList.remove("in");
    void im.offsetWidth;
    im.src = srcOf(s);
    im.alt = s.alt;
    im.classList.add("in");
    box.querySelector(".gfig figcaption").textContent =
      (S.length > 1 ? gi + 1 + " / " + S.length + (s.alt && s.alt !== gp.t ? ", " : "") : "") +
      (s.alt !== gp.t ? s.alt : "");
    box.querySelectorAll(".gthumbs button").forEach((b, k) => b.setAttribute("aria-current", k === gi));
  }
  function openP(id) {
    gp = ALL.find((p) => p.id === id);
    if (!gp) return;
    const S = shots(gp);
    box.setAttribute("aria-label", gp.t);
    box.style.setProperty("--c", C[gp.node.id]);
    box.style.setProperty("--g", GL[gp.node.id]);
    box.classList.toggle("one", S.length < 2);
    box.querySelector(".gthumbs").innerHTML = S.map(
      (s, k) =>
        '<button type="button" data-k="' +
        k +
        '" aria-label="' +
        esc(tf("Captura {n}", { n: k + 1 })) +
        '"><img src="' +
        srcOf(s) +
        '" alt="" loading="lazy"></button>',
    ).join("");
    box.querySelector(".ginfo").innerHTML =
      '<p class="wm"><span>' +
      esc(gp.node.short) +
      "</span><span>" +
      esc(gp.o) +
      "</span><span>" +
      esc(gp.y) +
      "</span></p>" +
      "<h2>" +
      ico(gp.id) +
      "<span>" +
      esc(gp.t) +
      '</span></h2><p class="wk"><b>' +
      esc(gp.n) +
      "</b> " +
      esc(gp.u) +
      '</p><p class="gtx">' +
      esc(gp.x) +
      "</p>" +
      (gp.r ? "<h3>" + t("Qué hice yo") + '</h3><p class="gtx">' + esc(gp.r) + "</p>" : "") +
      '<ul class="wst">' +
      gp.s.map((s) => "<li>" + esc(s) + "</li>").join("") +
      "</ul>" +
      '<p class="wl">' +
      gp.l.map(([a, u]) => '<a href="' + esc(u) + '">' + esc(a) + "</a>").join("") +
      "</p>";
    show(0);
    if (!box.open) box.showModal();
  }
  wall.addEventListener("click", (e) => {
    if (e.target.closest(".wl a")) return;
    const c = e.target.closest(".wc");
    if (c) openP(c.id.slice(2));
  });
  box.addEventListener("click", (e) => {
    if (e.target.closest(".gprev")) show(gi - 1);
    else if (e.target.closest(".gnext")) show(gi + 1);
    else if (e.target.closest(".gthumbs button")) show(+e.target.closest("button").dataset.k);
    else if (e.target.closest(".gx") || e.target === box) box.close();
  });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(gi - 1);
    else if (e.key === "ArrowRight") show(gi + 1);
  });
  addEventListener("themechange", () => {
    if (box.open) {
      box.querySelectorAll(".gthumbs img").forEach((im, k) => {
        im.src = srcOf(shots(gp)[k]);
      });
      show(gi);
    }
  });

  /* un enlace a #p-id (como los del recorrido) en el muro lleva a su tarjeta */
  function hit() {
    const m = /^#p-([a-z0-9-]+)$/.exec(location.hash);
    if (!m) return;
    const c = $("#w-" + m[1]);
    if (!c) return;
    fa = "all";
    fo = "all";
    apply();
    setTimeout(() => {
      goTo(c, 90);
      c.classList.remove("hit");
      void c.offsetWidth;
      c.classList.add("hit");
    }, 80);
  }
  addEventListener("hashchange", hit);
  if (location.hash) setTimeout(hit, 120);
})();

/* ================= CONTACTO ================= */
(function () {
  const box = $(".ctmain");
  if (!box) return;
  const MAIL = "braianwolkowyski2005@gmail.com",
    btn = $("#copyM"),
    st = $("#cstat");
  /* copiar el correo */
  async function copyText(s) {
    try {
      await navigator.clipboard.writeText(s);
      return true;
    } catch (_) {
      /* sigue abajo */
    }
    const ta = document.createElement("textarea");
    ta.value = s;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      /* nada */
    }
    ta.remove();
    return ok;
  }
  let back = 0;
  btn.addEventListener("click", async () => {
    const ok = await copyText(MAIL);
    clearTimeout(back);
    if (ok) {
      btn.classList.add("ok");
      btn.querySelector("span").textContent = t("Copiado");
      st.textContent = t("Correo copiado. Pegalo donde quieras.");
      back = setTimeout(() => {
        btn.classList.remove("ok");
        btn.querySelector("span").textContent = t("Copiar correo");
        st.textContent = "";
      }, 2600);
    } else {
      st.textContent = t("No pude copiarlo. Tocá el correo para abrir tu programa de mail, o seleccionalo y copialo.");
      const r = document.createRange();
      r.selectNodeContents($("#mailA"));
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    }
  });

  /* la hora en Resistencia y el sol (o la luna) sobre el arco del día */
  const lt = $("#ltime"),
    day = $("#ctday"),
    sun = $("#ctsun");
  const fmt = new Intl.DateTimeFormat(lang === "es" ? "es-AR" : "en-US", {
    timeZone: "America/Buenos_Aires",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  function tick() {
    const s = fmt.format(new Date());
    lt.textContent = s;
    const [h, m] = s.split(":").map(Number),
      x = (h % 24) + m / 60;
    let cx,
      cy,
      night = x < 6 || x >= 20;
    if (!night) {
      const f = Math.PI * (1 - (x - 6) / 14);
      cx = 160 + 130 * Math.cos(f);
      cy = 100 - 86 * Math.sin(f);
    } else {
      const u = ((x - 20 + 24) % 24) / 10,
        f = Math.PI * u;
      cx = 160 + 130 * Math.cos(f);
      cy = 100 + 30 * Math.sin(f);
    }
    sun.setAttribute("cx", cx.toFixed(1));
    sun.setAttribute("cy", cy.toFixed(1));
    day.classList.toggle("night", night);
  }
  tick();
  setInterval(tick, 30000);

  /* en pantallas anchas los cuatro canales cuelgan del centro con líneas que se mueven como en la portada */
  const fig = $(".ctnet"),
    svg = $("#ctsvg"),
    lis = [...box.querySelectorAll(".ctch li")];
  let raf = 0,
    t0 = 0,
    geo = null;
  function measure() {
    const f = fig.getBoundingClientRect();
    if (!f.width) {
      geo = null;
      return;
    }
    svg.setAttribute("viewBox", "0 0 " + f.width.toFixed(0) + " " + f.height.toFixed(0));
    const O = [f.width / 2, f.height / 2];
    geo = {
      O,
      P: lis.map((li) => {
        const r = li.getBoundingClientRect();
        const cx = r.left + r.width / 2 - f.left,
          cy = r.top + r.height / 2 - f.top;
        return [
          cx + (O[0] - cx) * (r.width / 2 / Math.max(1, Math.abs(O[0] - cx))) * 0.9,
          cy + (O[1] - cy) * (r.height / 2 / Math.max(1, Math.abs(O[1] - cy))) * 0.9,
        ];
      }),
    };
    svg.innerHTML =
      geo.P.map(
        (_, i) => '<path class="ln" style="--g:' + getComputedStyle(lis[i]).getPropertyValue("--g") + '"/>',
      ).join("") +
      '<circle class="hub" cx="' +
      O[0] +
      '" cy="' +
      O[1] +
      '" r="34"/><text class="hubt" x="' +
      O[0] +
      '" y="' +
      (O[1] + 7) +
      '" text-anchor="middle">BW</text>';
    draw(0);
  }
  function draw(s) {
    if (!geo) return;
    const { O, P: Q } = geo,
      ps = svg.querySelectorAll("path");
    Q.forEach((q, i) => {
      const mx = (O[0] + q[0]) / 2,
        my = (O[1] + q[1]) / 2,
        dx = q[0] - O[0],
        dy = q[1] - O[1],
        L = Math.hypot(dx, dy) || 1,
        w = Math.sin(s * 0.45 + i * 1.7) * 0.1 * L;
      ps[i].setAttribute(
        "d",
        "M" +
          O[0] +
          " " +
          O[1] +
          " Q" +
          (mx - (dy / L) * w).toFixed(1) +
          " " +
          (my + (dx / L) * w).toFixed(1) +
          " " +
          q[0].toFixed(1) +
          " " +
          q[1].toFixed(1),
      );
    });
  }
  /* línea viva: la tarjeta bajo el mouse o con el foco ilumina su línea */
  const light = (i) => {
    svg.querySelectorAll(".ln").forEach((l, k) => {
      l.classList.toggle("on", k === i);
      l.classList.toggle("dim", i >= 0 && k !== i);
    });
    if (!raf && geo) draw(t0 ? (performance.now() - t0) / 1000 : 0);
  };
  lis.forEach((li, i) => {
    li.addEventListener("pointerenter", () => light(i));
    li.addEventListener("pointerleave", () => light(-1));
    li.addEventListener("focusin", () => light(i));
    li.addEventListener("focusout", () => light(-1));
  });
  function loop(now) {
    raf = 0;
    if (!geo || RM() || document.hidden) return;
    if (!t0) t0 = now;
    draw((now - t0) / 1000);
    raf = requestAnimationFrame(loop);
  }
  function start() {
    measure();
    if (geo && !RM() && !raf) raf = requestAnimationFrame(loop);
  }
  addEventListener("resize", start);
  document.addEventListener("visibilitychange", start);
  if (document.fonts) document.fonts.ready.then(start);
  start();
})();
