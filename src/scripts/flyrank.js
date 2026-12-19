import { $, esc, RM, goTo } from "./core.js";
import { t, t as translate, tf, fmtDate, lang, href } from "./i18n.js";
import { pv } from "./previews.js";
import { TOPO } from "./topo.js";

// FlyRank AI internship: the three tracks, their assignments and the three cases.
const T = [
  {
    id: "fluency",
    name: "AI Fluency",
    l: "#e0a43a",
    d: "#80550c",
    viz: "chain",
    leg: "Arriba de cada título, lo que dejó esa entrega. El punto grande es el proyecto final.",
    out: {
      "fl-audit": "13 a 3",
      "fl-proving": "1 párrafo",
      "fl-prompt-ladder": "5 versiones",
      "fl-consistency": "Criterio",
      "fl-identity": "2 + 4 + 1",
      "send-the-link": "Protocolo",
    },
    q: "2026-10-07",
    cert: "https://internship.flyrank.ai/verify/FR-D11-C2310-32E8F?first_name=Braian",
    cap: "Seis entregas sobre cómo trabajar con IA, y cada una dejó algo concreto.",
    bus: null,
    tasks: [
      [
        "fl-audit",
        1,
        "AI Workflow Audit and Tool Setup",
        "Una auditoría de 13 de mis tareas, tres elegidas como objetivo con su definición de éxito, y un proyecto de Claude configurado con instrucciones propias.",
        [],
      ],
      [
        "fl-proving",
        1,
        "What Are You Proving?",
        "Una declaración de un párrafo para mi portafolio: una afirmación, la persona a la que va dirigida y la acción que espero de ella.",
        [],
      ],
      [
        "fl-prompt-ladder",
        2,
        "The Prompt Ladder",
        "Un prompt flojo de mi propio trayecto, mejorado en cinco versiones, de a una capa por vez, comparando la salida en cada paso.",
        [],
      ],
      [
        "fl-consistency",
        2,
        "Consistency, Not Talent",
        "Una sesión en vivo sobre criterio: las pocas decisiones de diseño que hacen que un portafolio se vea pensado.",
        [],
      ],
      [
        "fl-identity",
        3,
        "Decide Once: Build Your Identity Kit",
        "El kit de identidad de mi portafolio: dos tipografías, una paleta de cuatro colores y una línea de clima.",
        [],
      ],
      [
        "send-the-link",
        8,
        "Send the Link: Launch, Demo & Story",
        "Un protocolo para sumar cada caso de estudio nuevo al portafolio, el próximo ya elegido, y un balance honesto de lo construido.",
        [],
        "cap",
      ],
    ],
  },
  {
    id: "backend",
    name: "Backend AI Engineering",
    l: "#7d9bff",
    d: "#2f4fa8",
    viz: "stack",
    leg: "Se lee de abajo hacia arriba: cada tarea suma una capa a la misma API.",
    out: {
      "be-crud": "rutas",
      "be-database": "SQLite",
      "be-docker": "Docker",
      "be-auth": "JWT",
      "be-scraper": "scraper",
    },
    q: "2026-10-16",
    cert: "https://internship.flyrank.ai/verify/FR-D11-17E5A-519AB?first_name=Braian",
    cap: "Cinco tareas que se apilan como capas de una misma API, hasta el proyecto final.",
    bus: {
      name: "CompetitorWatch API",
      ids: ["be-crud", "be-database", "be-docker", "be-auth", "be-scraper", "be-10x"],
      c: "c-competitor",
    },
    tasks: [
      [
        "be-crud",
        2,
        "Build your first CRUD API",
        "Una API de tareas en FastAPI, en memoria, con documentación Swagger y cada código de estado comprobado con curl.",
        [],
      ],
      [
        "be-database",
        3,
        "Connecting to the database",
        "La misma API sobre SQLite con el mismo contrato: tabla creada al arrancar, datos iniciales y persistencia entre reinicios.",
        [],
      ],
      [
        "be-docker",
        3,
        "Containerize your stack",
        "FastAPI y PostgreSQL 16 en Docker Compose, con las rutas y esquemas intactos. Los datos sobreviven a docker compose down.",
        [],
      ],
      [
        "be-auth",
        4,
        "Auth: login and protect",
        "Inicio de sesión con Supabase Auth y verificación de JWT Bearer como una dependencia reutilizable de FastAPI.",
        [],
      ],
      [
        "be-scraper",
        5,
        "The polite scraper",
        "Recorre tres páginas de un catálogo con 500 ms de espera, guarda el HTML en caché, valida cada ítem con Pydantic y registra las URLs rotas en vez de frenar.",
        [],
      ],
      [
        "be-10x",
        8,
        "Your 10x Solution: CompetitorWatch API",
        "Las cinco tareas anteriores, juntas en una API que vigila el catálogo de un competidor.",
        [],
        "cap",
        "c-competitor",
      ],
    ],
  },
  {
    id: "frontend",
    name: "Front-end AI Engineering",
    l: "#c58cf0",
    d: "#6b3a8a",
    viz: "leds",
    leg: "Cada LED es una entrega y el número, su semana. Es una tira LED porque Light designer controla una de verdad.",
    q: "2026-12-07",
    cert: "https://internship.flyrank.ai/verify/FR-D11-763AD-D9E27?first_name=Braian",
    cap: "Quince entregas en ocho semanas. Las que cuelgan de la línea forman Light designer.",
    bus: {
      name: "Light designer",
      ids: ["fe-skeleton", "fe-streaming", "fe-tools", "fe-errors", "fe-testing", "fe-audit", "fe-production"],
      c: "c-ld",
    },
    tasks: [
      [
        "fe-toolchain",
        1,
        "Environment and AI toolchain",
        "El repositorio del laboratorio: licencia, un CLAUDE.md con el stack y las reglas, Conventional Commits y Claude Code criticando el README.",
        [["Repositorio", "https://github.com/wolkowyski/flyrank-frontend-lab"]],
      ],
      [
        "fe-workflow-drill",
        2,
        "The AI-assisted workflow drill",
        "Escenas guardadas para el banco de la tira LED, hechas con un prompt de una línea y con una especificación precisa, comparando los dos diffs.",
        [["Probarlo", "https://wolkowyski.github.io/flyrank-frontend-lab/strip-bench/"]],
      ],
      [
        "fe-react-ai",
        3,
        "React app development with AI",
        "Light hunt, un buscador de obras sobre la luz del Museo de Arte de Cleveland, con seis prompts chicos y ocho correcciones a mano.",
        [["Probarlo", "https://wolkowyski.github.io/flyrank-frontend-lab/light-hunt/"]],
      ],
      [
        "fe-skeleton",
        3,
        "Capstone skeleton, deployed",
        "Acá arranca Light designer: Next.js con App Router en Vercel, cada pantalla de la especificación como ruta y una página de estado.",
        [],
      ],
      [
        "fe-accessible",
        4,
        "Accessible component fundamentals",
        "Un modal, pestañas y un desplegable escritos a mano según el APG, al lado de shadcn/ui.",
        [["Probarlo", "https://wolkowyski.github.io/flyrank-frontend-lab/playground/"]],
      ],
      [
        "fe-streaming",
        4,
        "Streaming AI chat interface",
        "Un chat que responde palabra por palabra, con Stop a mitad de la respuesta y la clave en el servidor.",
        [],
      ],
      [
        "fe-tools",
        5,
        "Tool results and structured output in the UI",
        "Una herramienta designScene con esquema de Zod que devuelve los frames exactos del protocolo de la tira, dibujada como tarjeta con cuatro estados.",
        [],
      ],
      [
        "fe-errors",
        5,
        "Error states, empty states, edge cases",
        "Sin conexión, stream cortado, límites de uso y salida inválida: cada uno con un mensaje diseñado y un Reintentar que funciona.",
        [],
      ],
      [
        "fe-buttons",
        6,
        "Buttons with a Brain",
        "Dos botones de un mismo componente, con una máquina de estados pura que descarta los clics de más.",
        [["Probarlo", "https://wolkowyski.github.io/flyrank-frontend-lab/buttons/"]],
      ],
      [
        "fe-testing",
        6,
        "Testing pass",
        "Testing Library por rol y etiqueta, la ruta de IA simulada y Playwright del flujo principal. CI bloquea el merge.",
        [],
      ],
      [
        "fe-3d",
        7,
        "Your First 3D Experience on the Web",
        "La tira LED de atrás de mi monitor en React Three Fiber, con el protocolo real de mi driver, cargada recién cuando entra en pantalla.",
        [["Probarlo", "https://wolkowyski.github.io/flyrank-frontend-lab/strip-bench/"]],
      ],
      [
        "fe-audit",
        7,
        "Accessibility and performance audit",
        "Lighthouse, WAVE, teclado y NVDA contra producción, con los arreglos aplicados.",
        [],
      ],
      [
        "fe-shader",
        8,
        "Signature Hero: A Fullscreen Shader",
        "Un fragment shader en GLSL sobre WebGL2 puro que dibuja los cuatro nodos de este portafolio como luz. Es la portada del sitio.",
        [["Verlo", "https://wolkowyski.github.io/flyrank-frontend-lab/hero/"]],
      ],
      [
        "fe-production",
        8,
        "Production deployment and README",
        "Producción en Vercel con la ruta de IA protegida contra abusos, pasada en cuatro navegadores.",
        [],
      ],
      [
        "fe-ship-it",
        8,
        "Ship It: Cursada",
        "El proyecto final del trayecto: una agenda de estudio armada con la IA que trae Chrome.",
        [],
        "cap",
        "c-cursada",
      ],
    ],
  },
];
const CASES = [
  {
    id: "c-ld",
    tr: 2,
    k: "Front-end AI Engineering, siete entregas",
    t: "Light designer",
    lede: "Un chat que diseña escenas para la tira LED de atrás de mi monitor y responde con los frames exactos de su protocolo, listos para mandar.",
    facts: [
      ["225", "pruebas en 26 archivos; CI bloquea el merge"],
      ["100", "Lighthouse móvil en las cuatro categorías"],
      ["96 a 100", "prácticas recomendadas, antes y después de la auditoría"],
      ["90 a 0 ms", "tiempo de bloqueo total en la misma auditoría"],
    ],
    did: [
      "El modelo no inventa comandos: una herramienta con esquema de Zod devuelve frames que el protocolo acepta.",
      "Cada falla tiene su pantalla: sin conexión, stream cortado, límite de uso y salida inválida, con un Reintentar que funciona.",
      "La ruta de IA en producción está protegida contra abusos y la clave nunca sale del servidor.",
    ],
    l: [
      ["Abrir la app", "https://light-designer-rouge.vercel.app"],
      ["Auditoría", "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/AUDIT.md"],
      ["README", "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/README.md"],
    ],
    img: href("/img/light-designer.webp"),
    alt: "Pantalla Describe a light de Light designer: una escena lista llamada Warm Reading, con sus frames de protocolo y la vista previa de la tira encendida en ámbar.",
    hit: ["fe-skeleton", "fe-streaming", "fe-tools", "fe-errors", "fe-testing", "fe-audit", "fe-production"],
  },
  {
    id: "c-cursada",
    tr: 2,
    k: "Front-end AI Engineering, proyecto final",
    t: "Cursada",
    lede: "Lee los programas de cada materia con la IA que trae Chrome y arma una sola agenda de estudio del cuatrimestre, sin costo para nadie.",
    facts: [
      ["0,457 a 0", "desplazamiento de diseño acumulado, después de la auditoría"],
      ["0", "violaciones de WCAG 2.2 AA según axe"],
    ],
    did: [
      "La IA corre en el navegador de quien la usa: no hay servidor de modelos ni clave que pagar.",
      "La auditoría encontró el desplazamiento de diseño y lo llevó a cero.",
    ],
    l: [
      ["Abrir la app", "https://cursada-wolkowyski.vercel.app"],
      ["Repositorio", "https://github.com/wolkowyski/cursada"],
    ],
    img: href("/img/cursada.webp"),
    w: 960,
    h: 645,
    alt: "Pantalla principal de Cursada con las materias de ejemplo: Esta semana estudiá esto cuenta 7 días al primer parcial de Bases de Datos y lista sus unidades.",
    hit: ["fe-ship-it"],
  },
  {
    id: "c-competitor",
    tr: 1,
    k: "Backend AI Engineering, proyecto final",
    t: "CompetitorWatch API",
    lede: "Ingiere el catálogo de un competidor página por página, normaliza precios y stock, guarda las páginas en caché y hace upsert de todo en SQLite, para filtrar el catálogo en vez de revisarlo a mano.",
    facts: [
      ["5", "tareas previas que confluyen: CRUD, base, Docker, auth y scraper"],
      ["JWT", "firmados y con vencimiento en las rutas que modifican datos"],
    ],
    did: [
      "El scraper respeta al sitio: espera entre páginas, guarda caché y registra lo roto sin frenar.",
      "Las rutas de lectura son abiertas; las que escriben piden token.",
    ],
    l: [["Repositorio", "https://github.com/wolkowyski/competitor-watch-api"]],
    img: href("/img/competitor-watch.webp"),
    w: 960,
    h: 585,
    cap: "Captura real de la documentación Swagger de la API.",
    alt: "Documentación Swagger de CompetitorWatch API con las rutas de salud, autenticación e ingesta del catálogo.",
    hit: ["be-crud", "be-database", "be-docker", "be-auth", "be-scraper", "be-10x"],
  },
];
/* English: the data above is written in Spanish and translated once here. */
if (lang !== "es") {
  for (const tr of T) {
    tr.leg = t(tr.leg);
    tr.cap = t(tr.cap);
    for (const k in tr.out) tr.out[k] = t(tr.out[k]);
    for (const k of tr.tasks) {
      k[3] = t(k[3]);
      k[4] = k[4].map(([a, b]) => [t(a), b]);
    }
  }
  for (const c of CASES) {
    c.k = t(c.k);
    c.lede = t(c.lede);
    c.alt = t(c.alt);
    c.cap = c.cap && t(c.cap);
    c.facts = c.facts.map(([a, b]) => [t(a), t(b)]);
    c.did = c.did.map(t);
    c.l = c.l.map(([a, b]) => [t(a), b]);
  }
}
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
      t.d +
      '"><b>' +
      tic(i) +
      esc(t.name) +
      '</b><span class="mstrip">' +
      t.tasks.map((k, n) => '<i class="' + (k[5] === "cap" ? "cap" : "") + '" style="--n:' + n + '"></i>').join("") +
      "</span><small>" +
      tf("{n} entregas, certificado el {d}", { n: t.tasks.length, d: fmtDate(t.q, 1) }) +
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
    t.d +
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
    t.d +
    '"><span class="seal" aria-hidden="true"><svg viewBox="0 0 40 40"><circle class="ring" cx="20" cy="20" r="17"/><circle cx="20" cy="20" r="11.5"/><path d="M15 20.5l3.4 3.4L25.5 17"/></svg></span><b>' +
    esc(t.name) +
    "</b>" +
    tf("Requisitos cumplidos el {d}.", { d: fmtDate(t.q, 1) }) +
    ' <a href="' +
    esc(t.cert) +
    '">' +
    translate("Verificar") +
    "</a></div>",
).join("");
function goF(id, block) {
  goTo($("#" + id), block || 64);
}
const lab = (k) =>
  esc(tf("Semana {n}", { n: k[1] })) + ": " + esc(k[2]) + (k[5] === "cap" ? esc(t(", proyecto final")) : "");
let mode = "viz";
/* la lista muestra todas las entregas con su título y qué se puede abrir de cada una */
function tagsOf(t, k) {
  const g = [];
  if (k[5] === "cap") g.push(translate("Proyecto final"));
  if (k[4].some((l) => /^(Probarlo|Verlo)$/.test(l[0]))) g.push(translate("Demo"));
  if (k[4].some((l) => /^Repositorio$/.test(l[0]))) g.push(translate("Repositorio"));
  if (k[6] || (t.bus && t.bus.ids.includes(k[0]) && k[5] !== "cap")) g.push(translate("En un caso"));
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
          (k[5] === "cap" ? " cap" : "") +
          '" data-i="' +
          i +
          '" aria-pressed="false" tabindex="-1"><span class="w">' +
          esc(tf("Semana {n}", { n: k[1] })) +
          "</span><b>" +
          esc(k[2]) +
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
  if (t.viz === "leds")
    return (
      '<div class="pcb"><div class="leds"' +
      g +
      ">" +
      t.tasks
        .map(
          (k, i) =>
            '<button type="button" class="led tk' +
            (k[5] === "cap" ? " cap" : "") +
            '" style="--l:' +
            t.l +
            ";--i:" +
            i +
            '" data-i="' +
            i +
            '" aria-pressed="false" aria-label="' +
            lab(k) +
            '" tabindex="-1"><i></i><span class="w">' +
            k[1] +
            "</span></button>",
        )
        .join("") +
      '</div><svg class="busv" id="bus" aria-hidden="true"></svg></div>'
    );
  if (t.viz === "stack") {
    const ci = t.tasks.findIndex((k) => k[5] === "cap"),
      c = t.tasks[ci];
    return (
      '<div class="stack"' +
      g +
      '><div class="layers">' +
      t.tasks
        .map((k, i) =>
          k[5] === "cap"
            ? ""
            : '<button type="button" class="layer tk" data-i="' +
              i +
              '" aria-pressed="false" aria-label="' +
              lab(k) +
              '" tabindex="-1"><span class="w">' +
              tf("Semana {n}", { n: k[1] }) +
              "</span><b>" +
              esc(k[2]) +
              '</b><span class="add">' +
              esc(t.out[k[0]]) +
              "</span></button>",
        )
        .join("") +
      "</div>" +
      '<button type="button" class="capbox tk" data-i="' +
      ci +
      '" aria-pressed="false" aria-label="' +
      lab(c) +
      '" tabindex="-1"><span class="w">' +
      tf("Semana {n}, proyecto final", { n: c[1] }) +
      "</span><b>" +
      esc(t.bus.name) +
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
          (k[5] === "cap" ? " cap" : "") +
          '" data-i="' +
          i +
          '" aria-pressed="false" aria-label="' +
          lab(k) +
          '" tabindex="-1"><span class="w">' +
          tf("Semana {n}", { n: k[1] }) +
          '</span><span class="o">' +
          esc(t.out[k[0]]) +
          "</span><b>" +
          esc(k[2]) +
          "</b></button>",
      )
      .join("") +
    "</div>"
  );
}
const tks = () => [...viz.querySelectorAll(".tk")].sort((a, b) => a.dataset.i - b.dataset.i);
function renderTrack(anim) {
  const t = T[cur];
  panel.style.setProperty("--l", t.l);
  panel.style.setProperty("--d", t.d);
  panel.setAttribute("aria-labelledby", "tab-" + t.id);
  [...tabs.children].forEach((b, i) => {
    b.setAttribute("aria-selected", i === cur);
    b.tabIndex = i === cur ? 0 : -1;
  });
  $("#cap1").textContent = t.cap;
  $("#legend").textContent = mode === "list" ? translate("En orden de semana. Tocá una para ver su detalle.") : t.leg;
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
  const badge = k[5] === "cap" ? '<span class="badge">' + translate("Proyecto final aprobado") + "</span>" : "";
  const inBus = t.bus && t.bus.ids.includes(k[0]) && k[5] !== "cap";
  const caseId = k[6] || (inBus ? t.bus.c : null);
  fdet.innerHTML =
    badge +
    '<div class="k">' +
    tf("Semana {n}", { n: k[1] }) +
    (inBus ? esc(tf(", parte de {t}", { t: t.bus.name })) : "") +
    "</div><h3>" +
    esc(k[2]) +
    "</h3><p>" +
    esc(k[3]) +
    "</p>" +
    (k[4].length
      ? '<div class="links">' + k[4].map((l) => '<a href="' + esc(l[1]) + '">' + esc(l[0]) + "</a>").join("") + "</div>"
      : "") +
    (caseId
      ? '<a href="#' +
        caseId +
        '" class="tocase" data-case="' +
        caseId +
        '">' +
        esc(tf("Ver el caso de {t}", { t: CASES.find((c) => c.id === caseId).t })) +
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
  if (!t.bus) {
    bus.style.height = "8px";
    return;
  }
  bus.style.height = "46px";
  const br = bus.getBoundingClientRect();
  if (!br.width) return;
  const xs = [];
  tks().forEach((b, i) => {
    if (t.bus.ids.includes(t.tasks[i][0])) {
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
    esc(t.bus.name) +
    "</text>";
}
$("#cases").innerHTML = CASES.map((c, i) => {
  const t = T[c.tr];
  const media = c.img
    ? '<figure class="shot" style="margin:0"><img src="' +
      c.img +
      '" alt="' +
      esc(c.alt) +
      '" width="' +
      (c.w || 960) +
      '" height="' +
      (c.h || 840) +
      '" loading="lazy"></figure><p class="cap2">' +
      esc(c.cap || translate("Captura real de la pantalla principal.")) +
      "</p>"
    : '<div class="shot ph">' + pv[c.pv] + "</div>";
  const made =
    '<div class="made" style="--d:' +
    t.d +
    '">' +
    esc(tf("Entregas de {t} que lo forman", { t: t.name })) +
    '<div class="mstrip">' +
    t.tasks
      .map(
        (k, n) =>
          '<i class="' +
          (k[5] === "cap" ? "cap " : "") +
          (c.hit.includes(k[0]) ? "hit" : "") +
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
    t.d +
    '"><div><div class="k">' +
    esc(c.k) +
    "</div><h3>" +
    esc(c.t) +
    "</h3><p>" +
    esc(c.lede) +
    '</p><div class="facts">' +
    c.facts.map((f) => "<div><b>" + esc(f[0]) + "</b><span>" + esc(f[1]) + "</span></div>").join("") +
    "</div><ul>" +
    c.did.map((d) => "<li>" + esc(d) + "</li>").join("") +
    '</ul><div class="links" style="color:var(--c-acc)">' +
    c.l.map((l) => '<a href="' + esc(l[1]) + '">' + esc(l[0]) + "</a>").join("") +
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
  const tj = T.findIndex((x) => x.tasks.some((k) => k[0] === id));
  if (tj >= 0) {
    cur = tj;
    renderTrack(false);
    select(
      T[cur].tasks.findIndex((k) => k[0] === id),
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
