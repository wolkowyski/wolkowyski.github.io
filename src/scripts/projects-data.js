import { t, lang } from "./i18n.js";

/* The 16 projects in their four nodes, written in Spanish and translated once here. */
export const C = { be: "#2f4fa8", sy: "#8c3a2e", un: "#5d6b22", fe: "#6b3a8a" };
export const NODES = [
  {
    id: "be",
    no: 0,
    gl: 1,
    name: "Backend y datos",
    short: "Backend",
    projects: [
      {
        id: "competitor",
        big: "tab",
        n: "5 en 1",
        u: "API, base, auth, caché y scraping",
        t: "CompetitorWatch API",
        o: "FlyRank, proyecto final",
        y: "2026",
        fr: "c-competitor",
        x: "Ingiere el catálogo de un competidor, normaliza precios y stock y hace upsert en SQLite, con JWT firmados en las rutas que modifican datos.",
        s: ["Python", "FastAPI", "SQLite", "PyJWT", "pytest"],
        l: [["Repositorio", "https://github.com/wolkowyski/competitor-watch-api"]],
      },
      {
        id: "squatgym",
        n: "74 / 83",
        u: "requisitos implementados",
        t: "SquatGym Manager",
        tag: "salió de la facultad",
        o: "Facultad, implementado solo",
        y: "2026",
        x: "Un gimnasio con dos sucursales, del documento de requisitos al código: socios, cuotas, control de ingreso que bloquea a quien debe, clases, kiosco y máquinas. Una matriz de trazabilidad sigue cada uno de los 83 requisitos hasta el código y la prueba que lo cubre.",
        r: "Los requisitos y el diseño fueron en equipo. La app la implementé solo: backend, frontend, pruebas y despliegue.",
        s: ["Python", "FastAPI", "PostgreSQL", "React", "Docker"],
        l: [["Repositorio", "https://github.com/wolkowyski/squatgym-manager"]],
      },
      {
        id: "vitales",
        n: "20 pedidos",
        u: "a la vez por las últimas 10 unidades de stock",
        t: "EcoSys Vitales",
        tag: "salió de la facultad",
        o: "Facultad, implementado solo",
        y: "2026",
        x: "La especificación que escribimos en equipo para una residencia geriátrica, convertida en un sistema: fichas médicas versionadas con segunda aprobación, menús por dieta, stock con alertas, cuotas e informes, con roles y segundo factor. El stock se bloquea por fila mientras cambia: en una prueba, 20 consumos simultáneos se disputan las últimas 10 unidades, exactamente 10 salen bien y el stock nunca baja de cero. De sus 36 pruebas, 30 son de integración contra PostgreSQL real.",
        r: "Los requisitos fueron en equipo en 2024. El sistema lo implementé solo en 2026.",
        s: ["Java 25", "Spring Boot", "PostgreSQL", "React", "Testcontainers"],
        l: [["Repositorio", "https://github.com/wolkowyski/ecosys-vitales"]],
      },
      {
        id: "idempotency",
        n: "5 casos",
        u: "contra PostgreSQL real en CI",
        t: "Idempotencia y concurrencia",
        o: "Facultad, investigación",
        y: "2026",
        x: "Una API de reservas que acepta Idempotency-Key y repite la respuesta original ante reintentos, con bloqueos de fila para que dos clientes nunca reserven al mismo conductor.",
        r: "Escribí esta demo por mi cuenta para la investigación de mi grupo.",
        s: ["Java 21", "Spring Boot", "PostgreSQL", "Flyway"],
        l: [["Repositorio", "https://github.com/wolkowyski/demo-idempotencia-concurrencia"]],
      },
      {
        id: "inventario",
        n: "PDF y CSV",
        u: "del catálogo completo, con altas, bajas y cambios",
        t: "Inventario Electromisiones",
        o: "Propio",
        y: "2026",
        x: "Extrae el catálogo de una tienda PrestaShop con peticiones concurrentes, lo compara con la corrida anterior y exporta un PDF con búsqueda y un CSV para Excel.",
        s: ["Python", "Tkinter", "BeautifulSoup", "fpdf2"],
        l: [
          ["Repositorio", "https://github.com/wolkowyski/inventario-electromisiones"],
          ["Descargar", "https://github.com/wolkowyski/inventario-electromisiones/releases/latest"],
        ],
      },
    ],
  },
  {
    id: "sy",
    no: 1,
    gl: 0,
    name: "Sistemas y hardware",
    short: "Sistemas",
    projects: [
      {
        id: "numa",
        big: "numa",
        n: "Windows y Linux",
        u: "incluidos los nodos que el Administrador de tareas no muestra",
        t: "Monitor NUMA",
        o: "Propio",
        y: "2026",
        x: "RAM y CPU por nodo NUMA en vivo, para responder una pregunta concreta: ¿la opción NUMA de mi BIOS hace algo? Historial, topología, grabación en CSV y dos idiomas.",
        s: ["Rust", "egui", "Win32", "Linux sysfs"],
        l: [
          ["Repositorio", "https://github.com/wolkowyski/numa-monitor"],
          ["Descargar", "https://github.com/wolkowyski/numa-monitor/releases/latest"],
        ],
        rel: [["hero", "Su dibujo de nodos es el que usa la portada"]],
      },
      {
        id: "openrgb",
        n: "BLE",
        u: "protocolo obtenido por ingeniería inversa",
        t: "Driver BLEDOM para OpenRGB",
        o: "Propio, fork",
        y: "2026",
        x: "Un driver Bluetooth LE nativo para tiras ELK-BLEDOM dentro de OpenRGB: color directo, efectos con velocidad y reconexión automática, probado con hardware real.",
        s: ["C++", "Qt 6", "WinRT GATT"],
        l: [["Repositorio", "https://github.com/wolkowyski/OpenRGB_Custom"]],
        rel: [["ld", "Light designer genera los frames de este protocolo"]],
      },
    ],
  },
  {
    id: "fe",
    no: 3,
    gl: 3,
    name: "Frontend",
    short: "Frontend",
    projects: [
      {
        id: "ld",
        big: "ld",
        n: "225 pruebas",
        u: "y Lighthouse móvil 100 en las cuatro categorías",
        t: "Light designer",
        o: "FlyRank, 7 entregas",
        y: "2026",
        fr: "c-ld",
        x: "Un chat que diseña escenas para tu tira LED y devuelve los frames exactos de su protocolo.",
        s: ["Next.js", "Vercel AI SDK", "Zod"],
        l: [["Abrir la app", "https://light-designer-rouge.vercel.app"]],
        rel: [["openrgb", "Usa el protocolo del driver BLEDOM"]],
      },
      {
        id: "cursada",
        n: "0,457 a 0",
        u: "desplazamiento de diseño tras la auditoría",
        t: "Cursada",
        o: "FlyRank, proyecto final",
        y: "2026",
        fr: "c-cursada",
        x: "Lee los programas de cada materia con la IA que trae Chrome y arma una sola agenda de estudio del cuatrimestre.",
        s: ["Next.js", "Chrome built-in AI", "Playwright"],
        l: [["Abrir la app", "https://cursada-wolkowyski.vercel.app"]],
      },
      {
        id: "hero",
        n: "4 kB",
        u: "de script, WebGL2 sin librerías",
        t: "Hero con shader",
        o: "FlyRank, laboratorio",
        y: "2026",
        fr: "t:fe-shader",
        x: "El fragment shader que dibuja los cuatro nodos de este portafolio como luz. Es la portada de este sitio.",
        s: ["GLSL", "WebGL2", "TypeScript"],
        l: [
          ["Verlo solo", "https://wolkowyski.github.io/flyrank-frontend-lab/hero/"],
          ["Shader comentado", "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/hero/hero.frag"],
        ],
        rel: [["numa", "Dibuja los nodos de Monitor NUMA"]],
      },
    ],
  },
  {
    id: "un",
    no: 2,
    gl: 2,
    name: "Facultad",
    short: "Facultad",
    projects: [
      {
        id: "kernelflow",
        big: "gan",
        n: "800 lotes",
        u: "verificados contra un segundo simulador",
        t: "KernelFlow",
        o: "Facultad, equipo de 7",
        y: "2026",
        x: "Simula memoria con particiones variables y Best-Fit, y planificación SRTF apropiativa, paso a paso. Un segundo simulador, escrito aparte, lo verifica instante por instante.",
        r: "Participé, junto con el equipo, en el simulador, el segundo simulador que lo verifica, la interfaz, los ejecutables y el informe.",
        s: ["Python", "unittest", "PyInstaller"],
        l: [["Repositorio", "https://github.com/wolkowyski/KernelFlow-SO-Grupo15"]],
      },
      {
        id: "bdsql",
        n: "39 × 2",
        u: "ejercicios, en SQLite y PostgreSQL",
        t: "SQL y álgebra relacional",
        o: "Facultad, equipo de 6",
        y: "2026",
        x: "Los 39 ejercicios de SQL de la materia, cada uno comprobado en dos motores contra resultados calculados a mano, y el álgebra relacional en un evaluador propio.",
        r: "Participé en las consultas, el evaluador y los datos de prueba; después corregí cinco consultas y armé el repositorio.",
        s: ["SQL", "PostgreSQL", "SQLite", "pytest"],
        l: [["Repositorio", "https://github.com/wolkowyski/bases-de-datos-sql"]],
      },
      {
        id: "listas",
        n: "3 listas",
        u: "simple, doble y circular, nodo por nodo",
        t: "Listas enlazadas, paso a paso",
        o: "Facultad, herramienta de estudio",
        y: "2023",
        x: "Ejecuta inserción y eliminación de a una línea de pseudocódigo, animando cada nodo y cada puntero, con la notación de la cátedra.",
        s: ["JavaScript", "SVG"],
        l: [
          ["Probarlo", "https://wolkowyski.github.io/listas-enlazadas-paso-a-paso/"],
          ["Repositorio", "https://github.com/wolkowyski/listas-enlazadas-paso-a-paso"],
        ],
      },
      {
        id: "ssl",
        n: "LALR",
        u: "lexer, parser y traductor a HTML",
        t: "Lexer y parser de JSON",
        o: "Facultad, equipo de 4",
        y: "2025",
        x: "Tokeniza un formato JSON de equipos de trabajo, valida su gramática con un parser LALR y su significado contra un esquema, y lo traduce a HTML.",
        r: "Participé en el lexer, la gramática, la validación y la interfaz.",
        s: ["Python", "PLY", "Tkinter"],
        l: [["Repositorio", "https://github.com/wolkowyski/TPI-SSL-2025"]],
      },
      {
        id: "conquista",
        n: "16",
        u: "jugadores en duelos de preguntas",
        t: "La Conquista",
        o: "Facultad, equipo de 4",
        y: "2024",
        x: "Un juego de trivia por turnos donde 16 jugadores ganan territorio, modelado con objetos en Pharo.",
        r: "Participé en el modelo de objetos, los duelos y turnos, la interfaz y el paquete para Windows.",
        s: ["Pharo", "Smalltalk", "Morphic"],
        l: [["Repositorio", "https://github.com/wolkowyski/la-conquista-pharo"]],
      },
      {
        id: "aed",
        n: "391",
        u: "archivos, con C y Pascal compilados en CI",
        t: "Archivo de Algoritmos",
        o: "Facultad",
        y: "2023",
        x: "La guía de trabajos prácticos resuelta completa, parciales, finales y laboratorios en Pascal y C, revisados y comentados.",
        s: ["Pseudocódigo", "Pascal", "C"],
        l: [["Repositorio", "https://github.com/wolkowyski/algoritmos-y-estructuras-de-datos"]],
      },
    ],
  },
];
/* English: the data above is written in Spanish and translated once here. */
if (lang !== "es")
  for (const n of NODES) {
    n.name = t(n.name);
    n.short = t(n.short);
    for (const p of n.projects) {
      for (const k of ["n", "u", "t", "tag", "o", "x", "r"]) if (p[k]) p[k] = t(p[k]);
      p.s = p.s.map((x) => (x === "Pseudocódigo" ? t(x) : x));
      p.l = p.l.map(([a, b]) => [t(a), b]);
      if (p.rel) p.rel = p.rel.map(([a, b]) => [a, t(b)]);
    }
  }
export const ICO = {
  competitor:
    '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.4"/><path d="M9.5 15.5l2-2 1.8 1.4 2.4-2.6"/>',
  squatgym:
    '<path d="M2 12h20"/><rect x="4" y="7" width="3" height="10" rx="1"/><rect x="17" y="7" width="3" height="10" rx="1"/><path d="M8.5 9v6M15.5 9v6"/>',
  vitales:
    '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/><path d="M6.5 12.5h3l1.3-2.3 2 4.5 1.4-2.2h3.3"/>',
  idempotency:
    '<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20.2 3.8v4.4h-4.4"/><path d="M8.5 12.3l2.4 2.4 4.6-4.8"/>',
  inventario:
    '<path d="M3 7.5l9-4.5 9 4.5v9l-9 4.5-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/><path d="M7.5 5.2l9 4.5"/>',
  numa: '<rect x="5" y="5" width="14" height="14" rx="1.5"/><path d="M12 5v14"/><path d="M8.5 2v3M15.5 2v3M8.5 19v3M15.5 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',
  openrgb:
    '<rect x="2" y="14" width="20" height="5.5" rx="1"/><circle cx="7" cy="16.75" r=".9"/><circle cx="12" cy="16.75" r=".9"/><circle cx="17" cy="16.75" r=".9"/><path d="M9.2 9.6a4 4 0 0 1 5.6 0M6.6 6.8a7.6 7.6 0 0 1 10.8 0"/>',
  ld: '<path d="M4 4.5h16v11.5H10.5L6 20v-4H4z"/><circle cx="12" cy="10.2" r="2.2"/><path d="M12 5.9v.9M12 13.6v.9M7.7 10.2h.9M15.4 10.2h.9"/>',
  cursada:
    '<rect x="3" y="5" width="18" height="16" rx="1.5"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M7 14h4M7 17.5h7"/><path d="M17 13.5v2.4M15.8 14.7h2.4"/>',
  hero: '<circle cx="7" cy="7" r="2.4"/><circle cx="17" cy="7" r="2.4"/><circle cx="7" cy="17" r="2.4"/><circle cx="17" cy="17" r="2.4"/><path d="M9.4 7h5.2M7 9.4v5.2M17 9.4v5.2M9.4 17h5.2"/>',
  kernelflow:
    '<rect x="3" y="4" width="8" height="4" rx=".5"/><rect x="9" y="10" width="7" height="4" rx=".5"/><rect x="14" y="16" width="7" height="4" rx=".5"/><path d="M3 21h18"/>',
  bdsql:
    '<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
  listas:
    '<rect x="2" y="9" width="5" height="6" rx=".5"/><rect x="10" y="9" width="5" height="6" rx=".5"/><rect x="18" y="9" width="4" height="6" rx=".5"/><path d="M7 12h3M15 12h3"/><path d="M8.6 10.6L10 12l-1.4 1.4M16.6 10.6L18 12l-1.4 1.4"/>',
  ssl: '<path d="M8 4c-2 0-2 1.5-2 3v2c0 1.5-1 3-2 3 1 0 2 1.5 2 3v2c0 1.5 0 3 2 3M16 4c2 0 2 1.5 2 3v2c0 1.5 1 3 2 3-1 0-2 1.5-2 3v2c0 1.5 0 3-2 3"/><path d="M10 12h4"/>',
  conquista: '<path d="M5.5 21V3.5"/><path d="M5.5 4h12l-2.6 4 2.6 4h-12"/><path d="M3 21h9"/>',
  aed: '<rect x="8" y="2" width="8" height="4.5" rx="1"/><path d="M12 6.5V9"/><path d="M12 9l5 4-5 4-5-4z"/><path d="M12 17v4.5"/>',
};
export const ico = (id) =>
  ICO[id] ? '<span class="pico" aria-hidden="true"><svg viewBox="0 0 24 24">' + ICO[id] + "</svg></span>" : "";
export const ALL = NODES.flatMap((n) => n.projects.map((p) => ({ ...p, node: n })));
export const byId = (id) => ALL.find((p) => p.id === id);
export const LINKS = { be: ["l1", "v1"], sy: ["l1", "v2"], fe: ["v1", "l2"], un: ["v2", "l2"] };
