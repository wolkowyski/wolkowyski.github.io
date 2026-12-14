// All page content, in English and Spanish. app.js renders it on both pages
// (index.html and flyrank/index.html).

// FlyRank track certificates: listed under education and on each track of the internship page.
const FLYRANK_CERTIFICATES = {
  backend: "https://internship.flyrank.ai/verify/FR-D11-17E5A-519AB?first_name=Braian",
  fluency: "https://internship.flyrank.ai/verify/FR-D11-C2310-32E8F?first_name=Braian",
  frontend: "https://internship.flyrank.ai/verify/FR-D11-763AD-D9E27?first_name=Braian",
};

window.SITE = {
  ui: {
    en: {
      title: "Braian Wolkowyski · Backend developer",
      skip: "Skip to content",
      role: "Backend developer. Information Systems Engineering student at UTN FRRe, in Resistencia, Chaco, Argentina.",
      lede: "I build REST APIs, ingestion pipelines and LLM workflows, and I like going down to the metal when a problem asks for it: NUMA topology, Bluetooth LE protocols, CPU scheduling. Every course I take turns into a project, and every project ships with tests, documentation and a way to run it.",
      email: "Email me",
      cv: "CV (PDF)",
      cvUrl: "cv/braian-wolkowyski-cv-en.pdf",
      topologyTitle: "Projects",
      topologyNote: "Laid out like the NUMA nodes my monitor draws: one node per kind of work, one block per project. Pick a block to see what it does.",
      uniTitle: "University, year by year",
      uniNote: "Information Systems Engineering at Universidad Tecnológica Nacional, Facultad Regional Resistencia. Most of these were team projects, documented in Spanish.",
      toolsTitle: "Toolbox",
      eduTitle: "Education and certificates",
      verify: "verify",
      foot: "Written by hand, no framework. Hosted on GitHub Pages.",
      source: "Source code",
      node: "Node",
      stack: "Built with",
      projectsIn: (n) => (n === 1 ? "1 project" : `${n} projects`),
      academyTitle: "Anthropic Academy",
      academyNote: "20 courses from Anthropic's education program, completed in July 2026 during the FlyRank internship. The four closest to backend work come first, and the rest are in the list below. Each certificate links to its verification page on Skilljar, the platform where Anthropic issued it, and uses that page's name for the course.",
      academyFeatured: "Closest to backend work",
      academyRest: (n) => `The other ${n} courses`,
      pdf: "PDF",
      coursesIn: (n) => (n === 1 ? "1 course" : `${n} courses`),
      certificateOf: (title) => `Certificate of completion: ${title}`,
      expTitle: "Experience",
      myPart: "My part",
      flyrankTitle: "FlyRank internship",
      flyrankOpen: "Every assignment, track by track",
      flyrankNote: (c) => `Backend AI Engineering intern at FlyRank AI, remote, since July 2026: ${c.tracks} tracks, ${c.assignments} assignments and ${c.capstones} capstones so far, and ${c.hours} hours in the portal's hour log as of December 2026.`,
      frTitle: "FlyRank internship · Braian Wolkowyski",
      frHeading: "FlyRank AI internship",
      frLede: "The internship is self-paced and split into tracks. A track's certificate needs five of its own assignments and an accepted capstone. Here is everything I handed in, with the status the portal shows for it.",
      frMapTitle: "Tracks",
      frMapNote: "One node per track, in the order I took them, and one block per assignment, by week. The filled block is the capstone. Pick a block to go to it.",
      track: "Track",
      week: (n) => `Week ${n}`,
      trackCount: (assignments, capstones) => `${assignments} assignments${capstones ? " and a capstone" : ""}`,
      qualified: (date) => `Certificate requirements met on ${date}`,
      inProgress: "Track in progress.",
      verifyCertificate: "verify the certificate",
      capstone: "Capstone",
      status: { approved: "Approved", submitted: "Submitted", review: "In review" },
      sharedLead: "The capstone FlyRank counts for this certificate is",
      sharedTail: (track) => `, from ${track}, where it is described.`,
      alsoCounts: (track) => `FlyRank also counts it as the ${track} capstone.`,
    },
    es: {
      title: "Braian Wolkowyski · Desarrollador backend",
      skip: "Ir al contenido",
      role: "Desarrollador backend. Estudiante de Ingeniería en Sistemas de Información en la UTN FRRe, en Resistencia, Chaco, Argentina.",
      lede: "Hago APIs REST, pipelines de ingesta y flujos con LLMs, y me gusta bajar al hardware cuando el problema lo pide: topología NUMA, protocolos Bluetooth LE, planificación de CPU. Cada materia que curso termina en un proyecto, y cada proyecto sale con pruebas, documentación y una forma de ejecutarlo.",
      email: "Escribime",
      cv: "CV (PDF)",
      cvUrl: "cv/braian-wolkowyski-cv-es.pdf",
      topologyTitle: "Proyectos",
      topologyNote: "Ordenados como los nodos NUMA que dibuja mi monitor: un nodo por tipo de trabajo, un bloque por proyecto. Elegí un bloque para ver qué hace.",
      uniTitle: "La facultad, año por año",
      uniNote: "Ingeniería en Sistemas de Información en la Universidad Tecnológica Nacional, Facultad Regional Resistencia. Casi todos fueron trabajos en equipo, documentados en español.",
      toolsTitle: "Herramientas",
      eduTitle: "Formación y certificados",
      verify: "verificar",
      foot: "Hecho a mano, sin frameworks. Publicado en GitHub Pages.",
      source: "Código fuente",
      node: "Nodo",
      stack: "Hecho con",
      projectsIn: (n) => (n === 1 ? "1 proyecto" : `${n} proyectos`),
      academyTitle: "Anthropic Academy",
      academyNote: "20 cursos del programa educativo de Anthropic, completados en julio de 2026 durante la pasantía en FlyRank. Primero van los cuatro más cercanos al backend, y el resto está en la lista de abajo. Cada certificado enlaza a su página de verificación en Skilljar, la plataforma donde Anthropic lo emitió, y lleva el nombre del curso que figura en esa página.",
      academyFeatured: "Los más cercanos al backend",
      academyRest: (n) => `Los otros ${n} cursos`,
      pdf: "PDF",
      coursesIn: (n) => (n === 1 ? "1 curso" : `${n} cursos`),
      certificateOf: (title) => `Certificado de finalización: ${title}`,
      expTitle: "Experiencia",
      myPart: "Mi parte",
      flyrankTitle: "Pasantía en FlyRank",
      flyrankOpen: "Todas las tareas, trayecto por trayecto",
      flyrankNote: (c) => `Pasante de Backend AI Engineering en FlyRank AI, remoto, desde julio de 2026: ${c.tracks} trayectos, ${c.assignments} tareas y ${c.capstones} proyectos finales hasta ahora, y ${String(c.hours).replace(".", ",")} horas en el registro del portal a diciembre de 2026.`,
      frTitle: "Pasantía en FlyRank · Braian Wolkowyski",
      frHeading: "Pasantía en FlyRank AI",
      frLede: "La pasantía es a ritmo propio y está dividida en trayectos. El certificado de cada trayecto pide cinco tareas propias y un proyecto final aceptado. Acá está todo lo que entregué, con el estado que muestra el portal.",
      frMapTitle: "Trayectos",
      frMapNote: "Un nodo por trayecto, en el orden en que los hice, y un bloque por tarea, por semana. El bloque lleno es el proyecto final. Elegí un bloque para ir a él.",
      track: "Trayecto",
      week: (n) => `Semana ${n}`,
      trackCount: (assignments, capstones) => `${assignments} tareas${capstones ? " y un proyecto final" : ""}`,
      qualified: (date) => `Requisitos del certificado cumplidos el ${date}`,
      inProgress: "Trayecto en curso.",
      verifyCertificate: "verificar el certificado",
      capstone: "Proyecto final",
      status: { approved: "Aprobada", submitted: "Enviada", review: "En revisión" },
      sharedLead: "El proyecto final que FlyRank cuenta para este certificado es",
      sharedTail: (track) => `, de ${track}, donde está descripto.`,
      alsoCounts: (track) => `FlyRank también lo cuenta como proyecto final de ${track}.`,
    },
  },

  // Same entries as the CV (cv/en.html and cv/es.html), newest first.
  experience: [
    {
      role: { en: "Backend AI Engineering Intern", es: "Pasante de Backend AI Engineering" },
      org: "FlyRank AI",
      place: { en: "Remote", es: "Remoto" },
      when: { en: "Jul 2026 – present", es: "jul. 2026 – actualidad" },
      text: {
        en: "Completed the Backend AI Engineering, AI Fluency and Front-end AI Engineering tracks: backend services, data pipelines, LLM workflows and accessible, tested interfaces. My backend capstone, CompetitorWatch API, ingests a competitor's catalog page by page, normalizes prices and stock, caches the raw pages and upserts the results, with signed, expiring tokens on the write routes.",
        es: "Completé los trayectos Backend AI Engineering, AI Fluency y Front-end AI Engineering: servicios backend, pipelines de datos, flujos con LLMs e interfaces accesibles y probadas. Mi proyecto final de backend, CompetitorWatch API, ingiere el catálogo de un competidor página por página, normaliza precios y stock, guarda las páginas en caché y hace upsert de los resultados, con tokens firmados y con vencimiento en las rutas que modifican datos.",
      },
      stack: ["Python", "FastAPI", "SQLite", "JWT"],
      links: [
        { en: "Every assignment, by track", es: "Todas las tareas, por trayecto", url: "flyrank/" },
        { en: "CompetitorWatch API", es: "CompetitorWatch API", url: "https://github.com/wolkowyski/competitor-watch-api" },
      ],
    },
    {
      role: { en: "IT Laboratory Assistant, part-time (5 h/week)", es: "Auxiliar de Laboratorio de Informática, medio tiempo (5 h/semana)" },
      org: "UTN FRRe",
      place: "Resistencia, Chaco",
      when: { en: "Aug 2026 – present", es: "ago. 2026 – actualidad" },
      text: {
        en: "Keep the faculty's computer lab running: workstations, software installation and equipment for classes.",
        es: "Mantengo funcionando el laboratorio de informática de la facultad: puestos, instalación de software y equipos para las clases.",
      },
    },
    {
      role: { en: "Operations and Administrative Assistant, part-time", es: "Asistente administrativo y de operaciones, medio tiempo" },
      org: { en: "Family business", es: "Empresa familiar" },
      place: "Juan José Castelli, Chaco",
      when: { en: "Jan 2020 – present", es: "ene. 2020 – actualidad" },
      text: {
        en: "Handle day-to-day operations, client scheduling, billing records and inventory for a local service business.",
        es: "Me ocupo de la operación diaria, la agenda de clientes, la facturación y el inventario de un negocio de servicios local.",
      },
    },
  ],

  // The FlyRank internship, as the portal shows it (internship.flyrank.ai/intern/submissions).
  // Rendered on the home page as a summary and in full on flyrank/. Tasks go in week order:
  // adding an assignment is adding one entry to its track's tasks.
  // status: "approved", "submitted" or "review" (the portal's "In Review").
  // A capstone has capstone: true. sharedCapstone names a capstone from another track that
  // FlyRank also counts for this one, so it is described once.
  flyrank: {
    hours: 148.5, // the portal's hour log, December 2026
    tracks: [
      {
        id: "fluency",
        name: "AI Fluency",
        qualified: "2026-10-07",
        certificate: FLYRANK_CERTIFICATES.fluency,
        tasks: [
          {
            id: "fl-audit",
            week: 1,
            title: "AI Workflow Audit and Tool Setup",
            status: "review",
            text: {
              en: "An audit of 13 of my tasks, three of them picked as targets with a definition of success, and a Claude Project set up with custom instructions.",
              es: "Una auditoría de 13 de mis tareas, tres de ellas elegidas como objetivo con su definición de éxito, y un proyecto de Claude configurado con instrucciones propias.",
            },
          },
          {
            id: "fl-proving",
            week: 1,
            title: "What Are You Proving?",
            status: "submitted",
            text: {
              en: "A one-paragraph proof statement for my portfolio: one claim, the one person it is for and the one action I want from them.",
              es: "Una declaración de un párrafo para mi portafolio: una afirmación, la persona a la que va dirigida y la acción que espero de ella.",
            },
          },
          {
            id: "fl-prompt-ladder",
            week: 2,
            title: "The Prompt Ladder",
            status: "submitted",
            text: {
              en: "A weak prompt from my own track improved over five versions, one layer at a time, comparing the output at every step.",
              es: "Un prompt flojo de mi propio trayecto, mejorado en cinco versiones, de a una capa por vez, comparando la salida en cada paso.",
            },
          },
          {
            id: "fl-consistency",
            date: "2026-07-24",
            title: "Consistency, Not Talent (and Frame, Not Upstage)",
            status: "submitted",
            text: {
              en: "A live session on judgment: the few design choices that make a portfolio look intentional, a design that frames the work instead of upstaging it, and when a real screenshot beats an AI image.",
              es: "Una sesión en vivo sobre criterio: las pocas decisiones de diseño que hacen que un portafolio se vea pensado, un diseño que enmarca el trabajo en vez de taparlo, y cuándo una captura real le gana a una imagen hecha con IA.",
            },
          },
          {
            id: "fl-identity",
            week: 3,
            title: "Decide Once: Build Your Identity Kit",
            status: "submitted",
            text: {
              en: "The identity kit for my portfolio: two typefaces, a four-color palette and one line of mood, a precision console where the case studies stay the loudest thing on the page.",
              es: "El kit de identidad de mi portafolio: dos tipografías, una paleta de cuatro colores y una línea de clima, una consola de precisión donde los casos de estudio son lo que más se hace notar.",
            },
          },
          {
            id: "send-the-link",
            week: 8,
            capstone: true,
            title: "Send the Link: Launch, Demo & Story",
            status: "approved",
            text: {
              en: "A protocol for adding each new case study to my portfolio, the next one named (a resilient web scraping pipeline), a calendar reminder to do it, and an honest retrospective of the build.",
              es: "Un protocolo para sumar cada caso de estudio nuevo al portafolio, el próximo ya elegido (un pipeline de web scraping resiliente), un recordatorio en el calendario para hacerlo y un balance honesto de lo construido.",
            },
          },
        ],
      },
      {
        id: "backend",
        name: "Backend AI Engineering",
        qualified: "2026-10-16",
        certificate: FLYRANK_CERTIFICATES.backend,
        tasks: [
          {
            id: "be-crud",
            week: 2,
            title: "Build your first CRUD API",
            status: "submitted",
            text: {
              en: "A task API in FastAPI, in memory, with Swagger docs and every status code checked with curl.",
              es: "Una API de tareas en FastAPI, en memoria, con documentación Swagger y cada código de estado comprobado con curl.",
            },
          },
          {
            id: "be-database",
            week: 3,
            title: "Connecting to the database",
            status: "submitted",
            text: {
              en: "The same API on SQLite with the same contract: the table created on start, seed data, persistence across restarts and the required SQL queries.",
              es: "La misma API sobre SQLite con el mismo contrato: la tabla creada al arrancar, datos iniciales, persistencia entre reinicios y las consultas SQL pedidas.",
            },
          },
          {
            id: "be-docker",
            week: 3,
            title: "Containerize your stack",
            status: "submitted",
            text: {
              en: "FastAPI and PostgreSQL 16 in Docker Compose, with a Postgres repository in place of SQLite and the routes and schemas untouched. The data survives docker compose down.",
              es: "FastAPI y PostgreSQL 16 en Docker Compose, con un repositorio de Postgres en lugar de SQLite y las rutas y esquemas intactos. Los datos sobreviven a docker compose down.",
            },
          },
          {
            id: "be-auth",
            week: 4,
            title: "Auth: login and protect",
            status: "submitted",
            text: {
              en: "Login through Supabase Auth and JWT Bearer verification as a reusable FastAPI dependency, with the protected routes usable from Swagger.",
              es: "Inicio de sesión con Supabase Auth y verificación de JWT Bearer como una dependencia reutilizable de FastAPI, con las rutas protegidas usables desde Swagger.",
            },
          },
          {
            id: "be-scraper",
            week: 5,
            title: "The polite scraper",
            status: "submitted",
            text: {
              en: "Crawls the first three pages of a catalog (60 books) with a 500 ms delay, caches the HTML, validates every item with Pydantic and logs broken URLs instead of stopping. Five unit tests.",
              es: "Recorre las tres primeras páginas de un catálogo (60 libros) con 500 ms de espera, guarda el HTML en caché, valida cada ítem con Pydantic y registra las URLs rotas en vez de frenar. Cinco pruebas unitarias.",
            },
          },
          {
            id: "be-10x",
            week: 8,
            capstone: true,
            title: "Your 10x Solution: CompetitorWatch API",
            status: "approved",
            text: {
              en: "Ingests a competitor's catalog page by page, normalizes prices and stock, caches the raw pages and upserts everything into SQLite, with signed, expiring JWTs on the write routes. It puts five concepts from the program together: API, database, authentication, caching and scraping.",
              es: "Ingiere el catálogo de un competidor página por página, normaliza precios y stock, guarda las páginas en caché y hace upsert de todo en SQLite, con JWT firmados y con vencimiento en las rutas que modifican datos. Junta cinco conceptos del programa: API, base de datos, autenticación, caché y scraping.",
            },
            links: [
              { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/competitor-watch-api" },
            ],
          },
        ],
      },
      {
        id: "frontend",
        name: "Front-end AI Engineering",
        qualified: "2026-12-07",
        certificate: FLYRANK_CERTIFICATES.frontend,
        sharedCapstone: "send-the-link",
        links: [
          { en: "Frontend lab", es: "Laboratorio de frontend", url: "https://wolkowyski.github.io/flyrank-frontend-lab/" },
          { en: "Lab repository", es: "Repositorio del laboratorio", url: "https://github.com/wolkowyski/flyrank-frontend-lab" },
          { en: "Light designer", es: "Light designer", url: "https://light-designer-rouge.vercel.app" },
        ],
        tasks: [
          {
            id: "fe-toolchain",
            week: 1,
            title: "Environment and AI toolchain",
            status: "submitted",
            text: {
              en: "The lab repository itself: license, a CLAUDE.md with the stack and the rules, Conventional Commits, and Claude Code critiquing the README, with its suggestions applied.",
              es: "El propio repositorio del laboratorio: licencia, un CLAUDE.md con el stack y las reglas, Conventional Commits, y Claude Code criticando el README, con sus sugerencias aplicadas.",
            },
            links: [
              { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/flyrank-frontend-lab" },
              { en: "Screenshot", es: "Captura", url: "https://github.com/wolkowyski/flyrank-frontend-lab/tree/main/docs/fe-01" },
            ],
          },
          {
            id: "fe-workflow-drill",
            week: 2,
            title: "The AI-assisted workflow drill",
            status: "submitted",
            text: {
              en: "Saved scenes for the LED strip bench, built twice, from a one-line prompt and from a precise spec, with a write-up that compares the two diffs and names the mistakes the AI made.",
              es: "Escenas guardadas para el banco de la tira LED, hechas dos veces, con un prompt de una línea y con una especificación precisa, y un informe que compara los dos diffs y nombra los errores de la IA.",
            },
            links: [
              { en: "Try it", es: "Probarlo", url: "https://wolkowyski.github.io/flyrank-frontend-lab/strip-bench/" },
              { en: "Write-up", es: "Informe", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/docs/fe-04/WORKFLOW.md" },
              { en: "Round 1 branch", es: "Rama de la ronda 1", url: "https://github.com/wolkowyski/flyrank-frontend-lab/tree/drill/ronda-1-vaga" },
              { en: "Round 2 branch", es: "Rama de la ronda 2", url: "https://github.com/wolkowyski/flyrank-frontend-lab/tree/drill/ronda-2-precisa" },
            ],
          },
          {
            id: "fe-react-ai",
            week: 3,
            title: "React app development with AI",
            status: "submitted",
            text: {
              en: "Light hunt, a search app over artworks about light from the Cleveland Museum of Art's open API, built from six small prompts with explicit limits, plus eight fixes I made by hand, each in its own commit.",
              es: "Light hunt, un buscador de obras sobre la luz de la API abierta del Museo de Arte de Cleveland, hecho con seis prompts chicos con límites explícitos, más ocho correcciones que hice a mano, cada una en su propio commit.",
            },
            links: [
              { en: "Try it", es: "Probarlo", url: "https://wolkowyski.github.io/flyrank-frontend-lab/light-hunt/" },
              { en: "Prompts and fixes", es: "Prompts y correcciones", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-hunt/README.md" },
            ],
          },
          {
            id: "fe-skeleton",
            week: 3,
            title: "Capstone skeleton, deployed",
            status: "submitted",
            text: {
              en: "Light designer starts here: a Next.js App Router app on Vercel with every screen of its spec as a route, Server Components by default, Tailwind on the lab's tokens and a health page with the deployment, the commit and the lab's last CI run.",
              es: "Acá arranca Light designer: una app de Next.js con App Router en Vercel, con cada pantalla de su especificación como ruta, Server Components por defecto, Tailwind sobre los tokens del laboratorio y una página de estado con el deploy, el commit y la última corrida de CI del laboratorio.",
            },
            links: [
              { en: "See it", es: "Verlo", url: "https://light-designer-rouge.vercel.app" },
              { en: "Health page", es: "Página de estado", url: "https://light-designer-rouge.vercel.app/health" },
              { en: "Spec", es: "Especificación", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/SPEC.md" },
            ],
          },
          {
            id: "fe-accessible",
            week: 4,
            title: "Accessible component fundamentals",
            status: "submitted",
            text: {
              en: "A modal, tabs and a disclosure written by hand against the APG patterns, shown next to shadcn/ui, with notes on what Radix handles that mine had missed.",
              es: "Un modal, pestañas y un desplegable escritos a mano según los patrones del APG, al lado de shadcn/ui, con notas sobre lo que Radix resuelve y a los míos se les había pasado.",
            },
            links: [
              { en: "Try it", es: "Probarlo", url: "https://wolkowyski.github.io/flyrank-frontend-lab/playground/" },
              { en: "Code", es: "Código", url: "https://github.com/wolkowyski/flyrank-frontend-lab/tree/main/playground" },
              { en: "Notes", es: "Notas", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/playground/NOTES.md" },
            ],
          },
          {
            id: "fe-streaming",
            week: 4,
            title: "Streaming AI chat interface",
            status: "submitted",
            text: {
              en: "A chat that answers word by word through the Vercel AI SDK and Groq's free tier, with Stop mid-answer, several turns, the key kept on the server and a labeled demo mode when there is no key.",
              es: "Un chat que responde palabra por palabra con el AI SDK de Vercel y el plan gratuito de Groq, con Stop a mitad de la respuesta, varios turnos, la clave guardada en el servidor y un modo demo rotulado cuando no hay clave.",
            },
            links: [
              { en: "Try it", es: "Probarlo", url: "https://light-designer-rouge.vercel.app" },
              { en: "Chat route", es: "Ruta del chat", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/src/app/api/chat/route.ts" },
              { en: "Chat component", es: "Componente del chat", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/src/components/chat/Chat.tsx" },
            ],
          },
          {
            id: "fe-tools",
            week: 5,
            title: "Tool results and structured output in the UI",
            status: "submitted",
            text: {
              en: "A designScene tool with a Zod schema that runs on the server and returns the exact protocol frames for the strip. The UI draws it as a scene card with four distinct states, error included, and applying it to the strip takes a click.",
              es: "Una herramienta designScene con esquema de Zod que corre en el servidor y devuelve los frames exactos del protocolo para la tira. La interfaz la dibuja como una tarjeta de escena con cuatro estados distintos, error incluido, y aplicarla a la tira pide un clic.",
            },
            links: [
              { en: "Try it", es: "Probarlo", url: "https://light-designer-rouge.vercel.app" },
              { en: "The tool", es: "La herramienta", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/src/lib/ai/tools.ts" },
              { en: "Scene card", es: "Tarjeta de escena", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/src/components/chat/ToolPart.tsx" },
            ],
          },
          {
            id: "fe-errors",
            week: 5,
            title: "Error states, empty states, edge cases",
            status: "submitted",
            text: {
              en: "Offline, a stream cut in the middle, rate limits and bad tool output each show a designed message with a Retry that works, and the empty states lead somewhere useful. A cut stream counts as a cut even when Vercel closes it cleanly.",
              es: "Sin conexión, un stream cortado a la mitad, límites de uso y una salida inválida de la herramienta muestran cada uno un mensaje diseñado con un Reintentar que funciona, y los estados vacíos llevan a algo útil. Un stream cortado cuenta como corte aunque Vercel lo cierre de forma prolija.",
            },
            links: [
              { en: "Try it", es: "Probarlo", url: "https://light-designer-rouge.vercel.app" },
              { en: "Error sentences", es: "Mensajes de error", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/src/lib/ai/errors.ts" },
              { en: "Transport", es: "Transporte", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/src/lib/ai/transport.ts" },
            ],
          },
          {
            id: "fe-buttons",
            week: 6,
            title: "Buttons with a Brain: Motion & State Micro-interactions",
            status: "submitted",
            text: {
              en: "Two buttons from one component and one set of motion timings, through loading, success, error and disabled, with a pure state machine that drops extra clicks and reduced motion respected.",
              es: "Dos botones de un mismo componente y un mismo juego de tiempos, que pasan por carga, éxito, error y deshabilitado, con una máquina de estados pura que descarta los clics de más y respeto por el movimiento reducido.",
            },
            links: [
              { en: "Try it", es: "Probarlo", url: "https://wolkowyski.github.io/flyrank-frontend-lab/buttons/" },
              { en: "Timing notes", es: "Notas de tiempos", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/buttons/README.md" },
            ],
          },
          {
            id: "fe-testing",
            week: 6,
            title: "Testing pass",
            status: "submitted",
            text: {
              en: "Component tests with Testing Library, queried by role and label, for every message part, the tool card and a validated form, the AI route mocked, and a Playwright run of the main flow. CI blocks the merge to main: 225 tests in 26 files.",
              es: "Pruebas de componentes con Testing Library, buscando por rol y etiqueta, para cada tipo de parte del mensaje, la tarjeta de la herramienta y un formulario validado, la ruta de IA simulada y una corrida de Playwright del flujo principal. CI bloquea el merge a main: 225 pruebas en 26 archivos.",
            },
            links: [
              { en: "Chat tests", es: "Pruebas del chat", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/src/components/chat/Chat.test.tsx" },
              { en: "CI workflow", es: "Flujo de CI", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/.github/workflows/ci.yml" },
            ],
          },
          {
            id: "fe-3d",
            week: 7,
            title: "Your First 3D Experience on the Web",
            status: "submitted",
            text: {
              en: "The LED strip behind my monitor in React Three Fiber, driven by the real protocol from my OpenRGB driver, and loaded only when it comes into view, behind a still poster.",
              es: "La tira LED de atrás de mi monitor en React Three Fiber, manejada con el protocolo real de mi driver de OpenRGB, y cargada recién cuando entra en pantalla, detrás de un póster fijo.",
            },
            links: [
              { en: "Try it", es: "Probarlo", url: "https://wolkowyski.github.io/flyrank-frontend-lab/strip-bench/" },
              { en: "Performance notes", es: "Notas de rendimiento", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/strip-bench/README.md" },
            ],
          },
          {
            id: "fe-audit",
            week: 7,
            title: "Accessibility and performance audit",
            status: "submitted",
            text: {
              en: "Lighthouse, WAVE, a keyboard-only pass and NVDA's speech log against production. It found a focus drop after every answer, a streamed answer that NVDA never read aloud and a hydration error only bots saw. After the fixes, Lighthouse mobile scores 100 in all four categories.",
              es: "Lighthouse, WAVE, un recorrido solo con teclado y el registro de voz de NVDA contra producción. Encontró que el foco se perdía después de cada respuesta, que NVDA nunca leía la respuesta en streaming y un error de hidratación que solo veían los bots. Con los arreglos, Lighthouse móvil da 100 en las cuatro categorías.",
            },
            links: [
              { en: "Audit", es: "Auditoría", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/AUDIT.md" },
            ],
          },
          {
            id: "fe-shader",
            week: 8,
            title: "Signature Hero: A Fullscreen Shader",
            status: "submitted",
            text: {
              en: "A GLSL fragment shader on raw WebGL2 that draws the four nodes of this portfolio as light, leaning toward the cursor, with a still frame for reduced motion.",
              es: "Un fragment shader en GLSL sobre WebGL2 puro que dibuja los cuatro nodos de este portafolio como luz, inclinándose hacia el cursor, con un cuadro fijo para el movimiento reducido.",
            },
            links: [
              { en: "See it", es: "Verlo", url: "https://wolkowyski.github.io/flyrank-frontend-lab/hero/" },
              { en: "Commented shader", es: "Shader comentado", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/hero/hero.frag" },
            ],
          },
          {
            id: "fe-production",
            week: 8,
            title: "Production deployment and README",
            status: "submitted",
            text: {
              en: "Production on Vercel with the AI route guarded against abuse (a rate limit per address, size caps and a 30-second limit), a cross-browser pass in Chrome, Firefox, Safari and an iPhone profile, and a README a stranger can run from, including where the AI got it wrong.",
              es: "Producción en Vercel con la ruta de IA protegida contra abusos (un límite de pedidos por dirección, topes de tamaño y 30 segundos como máximo), una pasada en Chrome, Firefox, Safari y un perfil de iPhone, y un README con el que cualquiera puede correrla, incluidos los errores de la IA.",
            },
            links: [
              { en: "Open the app", es: "Abrir la app", url: "https://light-designer-rouge.vercel.app" },
              { en: "README", es: "README", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/README.md" },
              { en: "Limits", es: "Límites", url: "https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/light-designer/src/lib/ai/limits.ts" },
            ],
          },
          {
            id: "fe-ship-it",
            week: 8,
            capstone: true,
            title: "Ship It: Cursada",
            status: "approved",
            text: {
              en: "Reads each course's syllabus with Chrome's built-in AI and builds one study agenda for the term, at no cost to anyone. The audit caught the home page jumping when saved data loaded (layout shift 0.457) and brought it to 0; axe finds no WCAG 2.2 AA violations.",
              es: "Lee los programas de cada materia con la IA que trae Chrome y arma una sola agenda de estudio del cuatrimestre, sin costo para nadie. La auditoría detectó que la página principal saltaba al cargar los datos guardados (desplazamiento de 0,457) y lo bajó a 0; axe no encuentra violaciones de WCAG 2.2 AA.",
            },
            links: [
              { en: "Open the app", es: "Abrir la app", url: "https://cursada-wolkowyski.vercel.app" },
              { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/cursada" },
              { en: "Audit", es: "Auditoría", url: "https://github.com/wolkowyski/cursada/blob/main/docs/AUDIT.md" },
              { en: "Reflection", es: "Reflexión", url: "https://github.com/wolkowyski/cursada/blob/main/docs/REFLECTION.md" },
            ],
          },
        ],
      },
    ],
  },

  nodes: [
    {
      id: "backend",
      name: { en: "Backend and data", es: "Backend y datos" },
      projects: [
        {
          id: "idempotency",
          title: { en: "Idempotency and concurrency", es: "Idempotencia y concurrencia" },
          kind: { en: "Research demo, Desarrollo de Software, 2026", es: "Demo de investigación, Desarrollo de Software, 2026" },
          text: {
            en: "A booking API that accepts an Idempotency-Key header (IETF draft) and replays the original response on retries, and uses row locks in PostgreSQL so two clients can never book the same driver. Five cases run against the real database in CI, with a visual timeline of every request.",
            es: "Una API de reservas que acepta el header Idempotency-Key (draft de la IETF) y repite la respuesta original ante reintentos, y que usa bloqueos de fila en PostgreSQL para que dos clientes nunca reserven al mismo conductor. Cinco casos corren contra la base real en CI, con una línea de tiempo visual de cada petición.",
          },
          role: {
            en: "I wrote this demo on my own for my team's research on idempotency and concurrency.",
            es: "Escribí esta demo por mi cuenta para la investigación de mi grupo sobre idempotencia y concurrencia.",
          },
          stack: ["Java 21", "Spring Boot", "PostgreSQL", "Flyway", "Docker Compose"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/demo-idempotencia-concurrencia" },
            { en: "Python version: terminal and HTTP API", es: "Versión en Python: terminal y API HTTP", url: "https://github.com/wolkowyski/tp-investigacion-grupo2-ds" },
          ],
        },
        {
          id: "competitor",
          title: "CompetitorWatch API",
          kind: { en: "FlyRank capstone, 2026", es: "Proyecto final de FlyRank, 2026" },
          text: {
            en: "Ingests a competitor's catalog page by page, normalizes prices and stock, caches the raw pages and upserts everything into SQLite, so the catalog can be filtered instead of checked by hand. Signed, expiring JWTs protect the write routes.",
            es: "Ingiere el catálogo de un competidor página por página, normaliza precios y stock, guarda las páginas en caché y hace upsert de todo en SQLite, para filtrar el catálogo en vez de revisarlo a mano. Las rutas que modifican datos están protegidas con JWT firmados y con vencimiento.",
          },
          stack: ["Python", "FastAPI", "SQLite", "PyJWT", "pytest"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/competitor-watch-api" },
          ],
        },
        {
          id: "inventario",
          title: "Inventario Electromisiones",
          kind: { en: "Desktop tool, 2026", es: "Herramienta de escritorio, 2026" },
          text: {
            en: "Extracts a full PrestaShop catalog with concurrent requests, compares it with the previous run to report new, removed and renamed products, and exports a searchable PDF and a CSV ready for Excel.",
            es: "Extrae el catálogo completo de una tienda PrestaShop con peticiones concurrentes, lo compara con la corrida anterior para informar altas, bajas y cambios, y exporta un PDF con búsqueda y un CSV listo para Excel.",
          },
          stack: ["Python", "Tkinter", "BeautifulSoup", "fpdf2"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/inventario-electromisiones" },
            { en: "Download", es: "Descargar", url: "https://github.com/wolkowyski/inventario-electromisiones/releases/latest" },
          ],
        },
      ],
    },
    {
      id: "systems",
      name: { en: "Systems and hardware", es: "Sistemas y hardware" },
      projects: [
        {
          id: "numa",
          title: "Monitor NUMA",
          kind: { en: "Personal project, 2026", es: "Proyecto personal, 2026" },
          text: {
            en: "Live RAM and CPU per NUMA node for Windows and Linux, including the memory-only nodes that Task Manager hides. It answers a concrete question: is the NUMA option in my BIOS actually doing anything? History charts, topology, CSV recording and a Spanish and English interface.",
            es: "RAM y CPU por nodo NUMA en vivo, para Windows y Linux, incluidos los nodos de solo memoria que el Administrador de tareas no muestra. Responde una pregunta concreta: ¿la opción NUMA de mi BIOS hace algo? Gráficos de historial, topología, grabación en CSV e interfaz en español e inglés.",
          },
          stack: ["Rust", "egui", "Win32", "Linux sysfs", "GitHub Actions"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/numa-monitor" },
            { en: "Download", es: "Descargar", url: "https://github.com/wolkowyski/numa-monitor/releases/latest" },
          ],
        },
        {
          id: "openrgb",
          title: { en: "OpenRGB BLEDOM driver", es: "Driver BLEDOM para OpenRGB" },
          kind: { en: "Open-source fork, 2026", es: "Fork de código abierto, 2026" },
          text: {
            en: "A native Bluetooth LE driver for ELK-BLEDOM LED strips inside OpenRGB, built on a reverse-engineered protocol: direct color, the strip's own effects with speed control, and automatic reconnection. It also fixes EVGA RTX 30 cards resetting their ARGB header to a single LED. Tested on real hardware.",
            es: "Un driver Bluetooth LE nativo para tiras LED ELK-BLEDOM dentro de OpenRGB, sobre un protocolo obtenido por ingeniería inversa: color directo, los efectos propios de la tira con control de velocidad y reconexión automática. También corrige que las placas EVGA RTX 30 reinicien su header ARGB a un solo LED. Probado con hardware real.",
          },
          stack: ["C++", "Qt 6", "WinRT GATT"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/OpenRGB_Custom" },
            { en: "Windows build", es: "Versión para Windows", url: "https://github.com/wolkowyski/OpenRGB_Custom/releases/latest" },
          ],
        },
      ],
    },
    {
      id: "university",
      name: { en: "University", es: "Facultad" },
      projects: [
        {
          id: "kernelflow",
          title: "KernelFlow",
          kind: { en: "Sistemas Operativos, 2026, team of 7", es: "Sistemas Operativos, 2026, equipo de 7" },
          text: {
            en: "Simulates variable-partition memory with Best-Fit and preemptive shortest-remaining-time scheduling, step by step. A second simulator, written separately, checks it instant by instant over 800 random batches.",
            es: "Simula memoria con particiones variables y Best-Fit, y planificación SRTF apropiativa, paso a paso. Un segundo simulador, escrito aparte, lo verifica instante por instante en 800 lotes al azar.",
          },
          role: {
            en: "I worked on the simulator, the second simulator that checks it, the interface and the release builds, and the report, together with the team.",
            es: "Participé, junto con el equipo, en el simulador, el segundo simulador que lo verifica, la interfaz y los ejecutables, y el informe.",
          },
          stack: ["Python", "unittest", "PyInstaller"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/KernelFlow-SO-Grupo15" },
            { en: "Download", es: "Descargar", url: "https://github.com/wolkowyski/KernelFlow-SO-Grupo15/releases/latest" },
          ],
        },
        {
          id: "bdsql",
          title: { en: "SQL and relational algebra", es: "SQL y álgebra relacional" },
          kind: { en: "Bases de Datos, 2026, team of 6", es: "Bases de Datos, 2026, equipo de 6" },
          text: {
            en: "The course's 39 SQL exercises, each checked on SQLite and PostgreSQL against results worked out by hand, on sample data built so that a wrong query cannot pass by chance. The relational algebra solutions run on an evaluator written for the repo and must return the same rows as the SQL.",
            es: "Los 39 ejercicios de SQL de la materia, cada uno comprobado en SQLite y PostgreSQL contra resultados calculados a mano, con datos de prueba armados para que una consulta mal hecha no pase por casualidad. Las soluciones de álgebra relacional corren en un evaluador propio y tienen que devolver las mismas filas que el SQL.",
          },
          role: {
            en: "I worked on the queries, the relational algebra evaluator and the test data together with the team. After the course I fixed five queries and put this repository together.",
            es: "Participé, junto con el equipo, en las consultas, el evaluador de álgebra relacional y los datos de prueba. Después de la entrega corregí cinco consultas y armé este repositorio.",
          },
          stack: ["SQL", "PostgreSQL", "SQLite", "Python", "pytest"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/bases-de-datos-sql" },
          ],
        },
        {
          id: "vitales",
          title: "EcoSys Vitales",
          kind: { en: "Análisis de Sistemas de Información: requirements by a team of 5 in 2024, built in 2026", es: "Análisis de Sistemas de Información: requisitos de un equipo de 5 en 2024, implementado en 2026" },
          text: {
            en: "The requirements specification our team wrote for a nursing home, turned into a working system: versioned medical records that need a second approval, kitchen menus by diet, stock with low-stock alerts, orders, fees and reports, with roles and two-factor login. Of its 36 tests, 30 are integration tests against a real PostgreSQL, one of them hitting the stock from 20 threads at once.",
            es: "La especificación de requisitos que escribimos en equipo para una residencia geriátrica, convertida en un sistema que funciona: fichas médicas versionadas que necesitan una segunda aprobación, menús por dieta, stock con alertas, pedidos, cuotas e informes, con roles y segundo factor de ingreso. De sus 36 pruebas, 30 son de integración contra un PostgreSQL real, una de ellas con 20 hilos consumiendo stock a la vez.",
          },
          role: {
            en: "The requirements were teamwork. I built the system on my own in 2026: backend, frontend, tests and Docker.",
            es: "Los requisitos fueron en equipo. El sistema lo implementé solo en 2026: backend, frontend, pruebas y Docker.",
          },
          stack: ["Java 25", "Spring Boot", "PostgreSQL", "React", "Testcontainers"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/ecosys-vitales" },
          ],
        },
        {
          id: "squatgym",
          title: "SquatGym Manager",
          kind: { en: "Análisis de Sistemas de Información (2025, team of 4) and Diseño de Sistemas de Información (2026, team of 6), built in 2026", es: "Análisis de Sistemas de Información (2025, equipo de 4) y Diseño de Sistemas de Información (2026, equipo de 6), implementado en 2026" },
          text: {
            en: "A gym with two branches, from the requirements document to running code: members, fees, entry control that blocks overdue members, classes, the kiosk and the gym machines. A traceability matrix follows each of the 83 requirements to the code and the test that covers it: 74 are built, 7 in part and 2 were left out of scope. In 2026 it gained what our design course specified: a member portal with every use case of the student (online payment with the State pattern, schedule, attendance, health declaration), the branch manager's restock orders and logbook, kiosk coupons, class planning and the report layouts.",
            es: "Un gimnasio con dos sucursales, del documento de requisitos al código funcionando: socios, cuotas, control de ingreso que bloquea a quien debe, clases, kiosco y máquinas. Una matriz de trazabilidad sigue cada uno de los 83 requisitos hasta el código y la prueba que lo cubre: 74 están implementados, 7 en parte y 2 quedaron fuera de alcance. En 2026 sumó lo que especificamos en Diseño de Sistemas: un portal del socio con todos los casos de uso del alumno (pago en línea con el patrón State, cronograma, asistencia, declaración de salud), pedidos de reposición y novedades del encargado, cupones en el kiosco, planificación de clases y los informes con sus layouts.",
          },
          role: {
            en: "The requirements and the 2026 design were teamwork. I built the app on my own: backend, frontend, tests and deployment.",
            es: "Los requisitos y el diseño de 2026 fueron en equipo. La app la implementé solo: backend, frontend, pruebas y despliegue.",
          },
          stack: ["Python", "FastAPI", "PostgreSQL", "React", "Docker"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/squatgym-manager" },
            { en: "2026 design", es: "Diseño 2026", url: "https://github.com/wolkowyski/squatgym-manager/tree/main/docs/diseno-2026" },
            { en: "Try the prototype", es: "Probar el prototipo", url: "https://wolkowyski.github.io/SquatGym/" },
          ],
        },
        {
          id: "ssl",
          title: { en: "JSON lexer and parser", es: "Lexer y parser de JSON" },
          kind: { en: "Sintaxis y Semántica de los Lenguajes, 2025, team of 4", es: "Sintaxis y Semántica de los Lenguajes, 2025, equipo de 4" },
          text: {
            en: "Tokenizes a JSON format for work teams, validates its grammar with an LALR parser and its meaning against a schema, and translates it to HTML, all from a desktop interface.",
            es: "Tokeniza un formato JSON de equipos de trabajo, valida su gramática con un parser LALR y su significado contra un esquema, y lo traduce a HTML, todo desde una interfaz de escritorio.",
          },
          role: {
            en: "I worked on the lexer, the LALR grammar, the schema checks and the interface with its HTML output, together with the team.",
            es: "Participé, junto con el equipo, en el lexer, la gramática LALR, la validación contra el esquema y la interfaz con su salida en HTML.",
          },
          stack: ["Python", "PLY", "Tkinter"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/TPI-SSL-2025" },
          ],
        },
        {
          id: "conquista",
          title: "La Conquista",
          kind: { en: "Paradigmas de Programación, 2024, team of 4", es: "Paradigmas de Programación, 2024, equipo de 4" },
          text: {
            en: "A turn-based trivia game where 16 players win territory through timed question duels, modelled with objects in Pharo and played through a Morphic menu.",
            es: "Un juego de trivia por turnos donde 16 jugadores ganan territorio en duelos de preguntas con reloj, modelado con objetos en Pharo y jugado desde un menú Morphic.",
          },
          role: {
            en: "I worked on the object model, the duels and turns, the Morphic interface and the Windows package, together with the team.",
            es: "Participé, junto con el equipo, en el modelo de objetos, los duelos y turnos, la interfaz Morphic y el paquete para Windows.",
          },
          stack: ["Pharo", "Smalltalk", "Morphic"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/la-conquista-pharo" },
            { en: "Windows build", es: "Versión para Windows", url: "https://github.com/wolkowyski/la-conquista-pharo/releases/latest" },
          ],
        },
        {
          id: "listas",
          title: { en: "Linked lists, step by step", es: "Listas enlazadas, paso a paso" },
          kind: { en: "Study tool for Algoritmos y Estructuras de Datos", es: "Herramienta de estudio para Algoritmos y Estructuras de Datos" },
          text: {
            en: "Runs insertion and deletion on singly, doubly and circular linked lists one line of pseudocode at a time, animating every node and pointer. Written in the course's own notation, for first-year students.",
            es: "Ejecuta inserción y eliminación en listas simples, dobles y circulares de a una línea de pseudocódigo, animando cada nodo y cada puntero. Usa la notación de la cátedra, pensado para primer año.",
          },
          stack: ["JavaScript", "SVG", "Node test scripts"],
          links: [
            { en: "Try it", es: "Probarlo", url: "https://wolkowyski.github.io/listas-enlazadas-paso-a-paso/" },
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/listas-enlazadas-paso-a-paso" },
          ],
        },
        {
          id: "aed",
          title: { en: "Algorithms course archive", es: "Archivo de Algoritmos" },
          kind: { en: "Algoritmos y Estructuras de Datos, 2023–2026", es: "Algoritmos y Estructuras de Datos, 2023–2026" },
          text: {
            en: "The full exercise guide solved, exams, finals and labs in Pascal and C, reviewed and commented: 391 files of pseudocode, with the C and Pascal programs compiled in CI.",
            es: "La guía de trabajos prácticos resuelta completa, parciales, finales y laboratorios en Pascal y C, revisados y comentados: 391 archivos de pseudocódigo, con los programas en C y Pascal compilados en CI.",
          },
          stack: ["Pseudocode", "Pascal", "C"],
          links: [
            { en: "Repository", es: "Repositorio", url: "https://github.com/wolkowyski/algoritmos-y-estructuras-de-datos" },
          ],
        },
      ],
    },
  ],

  years: [
    {
      year: "2026",
      items: [
        { course: "Desarrollo de Software", project: "Idempotency and concurrency demo, and the course's team project", es: "Demo de idempotencia y concurrencia, y el TPI del curso", url: "https://github.com/wolkowyski/demo-idempotencia-concurrencia" },
        { course: "Sistemas Operativos", project: "KernelFlow, a memory and CPU scheduling simulator", es: "KernelFlow, simulador de memoria y planificación de CPU", url: "https://github.com/wolkowyski/KernelFlow-SO-Grupo15" },
        { course: "Bases de Datos", project: "SQL and relational algebra exercises, tested on SQLite and PostgreSQL", es: "Ejercicios de SQL y álgebra relacional, probados en SQLite y PostgreSQL", url: "https://github.com/wolkowyski/bases-de-datos-sql" },
        { course: "Diseño de Sistemas de Información", project: "SquatGym design (TPI 1 and 2): use cases, Realizar Pago, architecture, State pattern and report layouts, built into the app", es: "Diseño de SquatGym (TPI 1 y 2): casos de uso, Realizar Pago, arquitectura, patrón State y layouts de informes, implementados en la app", url: "https://github.com/wolkowyski/squatgym-manager/tree/main/docs/diseno-2026" },
        { course: "Diseño de Sistemas de Información", project: "Class practice diagrams: Warnier, class, sequence and state diagrams, use case realization and patterns", es: "Diagramas de las prácticas: Warnier, clases, secuencia, estados, realización de casos de uso y patrones", url: "https://github.com/wolkowyski/diseno-de-sistemas-2026" },
        { course: "Diseño de Sistemas de Información", project: "SquatGym clickable prototype in HTML, CSS and JavaScript, team of 6", es: "Prototipo navegable de SquatGym en HTML, CSS y JavaScript, equipo de 6", url: "https://github.com/wolkowyski/SquatGym" },
      ],
    },
    {
      year: "2025",
      items: [
        { course: "Sintaxis y Semántica de los Lenguajes", project: "Lexer, LALR parser and HTML translator for JSON", es: "Lexer, parser LALR y traductor a HTML para JSON", url: "https://github.com/wolkowyski/TPI-SSL-2025" },
        { course: "Análisis de Sistemas de Información", project: "SquatGym, requirements for a gym, later built as a web app", es: "SquatGym, requisitos de un gimnasio, después implementado como app web", url: "https://github.com/wolkowyski/squatgym-manager" },
      ],
    },
    {
      year: "2024",
      items: [
        { course: "Paradigmas de Programación", project: "La Conquista, a trivia game in Pharo", es: "La Conquista, juego de trivia en Pharo", url: "https://github.com/wolkowyski/la-conquista-pharo" },
        { course: "Paradigmas de Programación", project: "Functional and logic programming exercises in Haskell and Prolog", es: "Ejercicios de programación funcional y lógica en Haskell y Prolog", url: "https://github.com/wolkowyski/paradigmas-haskell-prolog" },
        { course: "Sintaxis y Semántica de los Lenguajes", project: "JSON interpreter with PLY that translates to HTML", es: "Intérprete JSON con PLY que traduce a HTML", url: "https://github.com/wolkowyski/TPI-SSL-2024" },
        { course: "Análisis de Sistemas de Información", project: "EcoSys Vitales, requirements for a nursing home, later built as a web app", es: "EcoSys Vitales, requisitos de una residencia geriátrica, después implementado como app web", url: "https://github.com/wolkowyski/ecosys-vitales" },
      ],
    },
    {
      year: "2023",
      items: [
        { course: "Algoritmos y Estructuras de Datos", project: "Course archive and a linked-list visualizer", es: "Archivo de la materia y un visualizador de listas", url: "https://github.com/wolkowyski/algoritmos-y-estructuras-de-datos" },
      ],
    },
    {
      year: "2022",
      items: [
        { course: "Seminario de Ingreso", project: "First algorithms in PSeInt, with flowcharts and desk checks", es: "Primeros algoritmos en PSeInt, con diagramas de flujo y pruebas de escritorio", url: "https://github.com/wolkowyski/seminario-ingreso-2022" },
      ],
    },
  ],

  tools: [
    { term: { en: "Languages", es: "Lenguajes" }, value: { en: "Python, Java, Rust, C++, C, SQL, JavaScript, Bash. At university, also Pascal and Smalltalk.", es: "Python, Java, Rust, C++, C, SQL, JavaScript, Bash. En la facultad, también Pascal y Smalltalk." } },
    { term: { en: "Backend", es: "Backend" }, value: { en: "FastAPI, Django, Spring Boot, REST, JWT, Pydantic, Flyway", es: "FastAPI, Django, Spring Boot, REST, JWT, Pydantic, Flyway" } },
    { term: { en: "Data", es: "Datos" }, value: { en: "PostgreSQL, SQLite, MySQL, relational modeling, locking and isolation levels", es: "PostgreSQL, SQLite, MySQL, modelado relacional, bloqueos y niveles de aislamiento" } },
    { term: { en: "Systems and desktop", es: "Sistemas y escritorio" }, value: { en: "Rust with egui, Qt 6, Tkinter, Bluetooth LE through WinRT, Win32 and Linux sysfs", es: "Rust con egui, Qt 6, Tkinter, Bluetooth LE con WinRT, Win32 y sysfs de Linux" } },
    { term: { en: "Testing and delivery", es: "Pruebas y entrega" }, value: { en: "pytest, unittest, integration scripts, GitHub Actions, Docker Compose, PyInstaller", es: "pytest, unittest, scripts de integración, GitHub Actions, Docker Compose, PyInstaller" } },
    { term: { en: "Applied AI", es: "IA aplicada" }, value: { en: "MCP (Model Context Protocol), RAG, token and context-window optimization", es: "MCP (Model Context Protocol), RAG, optimización de tokens y ventana de contexto" } },
  ],

  // Anthropic Academy certificates. Each one has its Skilljar verification page,
  // a thumbnail and the original PDF in academy/.
  academy: [
    {
      id: "api",
      name: { en: "Building on the Claude platform", es: "Desarrollo sobre la plataforma de Claude" },
      courses: [
        { id: "building-with-the-claude-api", featured: true, title: "Building with the Claude API", date: "2026-07-28", url: "https://verify.skilljar.com/c/hode8qkmys8e" },
        { id: "claude-platform-101", title: "Claude Platform 101", date: "2026-07-28", url: "https://verify.skilljar.com/c/pz2vg57pgefr" },
        { id: "mcp-introduction", title: "Introduction to Model Context Protocol", date: "2026-07-29", url: "https://verify.skilljar.com/c/rfbdvhsya3no" },
        { id: "mcp-advanced-topics", featured: true, title: "Model Context Protocol: Advanced Topics", date: "2026-07-29", url: "https://verify.skilljar.com/c/gkug5yywkbnt" },
        { id: "claude-amazon-bedrock", title: "Claude with Amazon Bedrock", date: "2026-07-30", url: "https://verify.skilljar.com/c/tcz3sxwxmhmc" },
        { id: "claude-google-cloud", title: "Claude on Google Cloud", date: "2026-07-29", url: "https://verify.skilljar.com/c/7qdg8wppqkpe" },
      ],
    },
    {
      id: "code",
      name: { en: "Claude Code and agents", es: "Claude Code y agentes" },
      courses: [
        { id: "claude-code-101", title: "Claude Code 101", date: "2026-07-27", url: "https://verify.skilljar.com/c/gmn3sewox3e7" },
        { id: "claude-code-in-action", featured: true, title: "Claude Code in Action", date: "2026-07-27", url: "https://verify.skilljar.com/c/fdkisc7uuj53" },
        { id: "agent-skills", title: "Introduction to agent skills", date: "2026-07-29", url: "https://verify.skilljar.com/c/qsbjsdkmpeiy" },
        { id: "subagents", featured: true, title: "Introduction to subagents", date: "2026-07-29", url: "https://verify.skilljar.com/c/gjcfozq93njh" },
      ],
    },
    {
      id: "fluency",
      name: { en: "AI Fluency and everyday Claude", es: "AI Fluency y uso de Claude" },
      courses: [
        { id: "ai-fluency-framework-foundations", title: "AI Fluency: Framework & Foundations", date: "2026-07-27", url: "https://verify.skilljar.com/c/2tek5p3me734" },
        { id: "ai-capabilities-limitations", title: "AI Capabilities and Limitations", date: "2026-07-27", url: "https://verify.skilljar.com/c/ro8ahd4xqu98" },
        { id: "ai-fluency-builders", title: "AI Fluency for Builders", date: "2026-07-27", url: "https://verify.skilljar.com/c/ipkq3wbi3udr" },
        { id: "claude-101", title: "Claude 101", date: "2026-07-27", url: "https://verify.skilljar.com/c/4n9hztx8qsqh" },
        { id: "claude-cowork", title: "Introduction to Claude Cowork", date: "2026-07-27", url: "https://verify.skilljar.com/c/3dq5hak3tnye" },
        { id: "ai-fluency-students", title: "AI Fluency for students", date: "2026-07-27", url: "https://verify.skilljar.com/c/cp6jeyv8nrpb" },
        { id: "ai-fluency-small-businesses", title: "AI Fluency for Small Businesses", date: "2026-07-27", url: "https://verify.skilljar.com/c/7xiept9viwf8" },
        { id: "ai-fluency-educators", title: "AI Fluency for educators", date: "2026-07-27", url: "https://verify.skilljar.com/c/vgdikmp4qp3y" },
        { id: "teaching-ai-fluency", title: "Teaching AI Fluency", date: "2026-07-27", url: "https://verify.skilljar.com/c/b4pwferfgg8v" },
        { id: "ai-fluency-nonprofits", title: "AI Fluency for nonprofits", date: "2026-07-27", url: "https://verify.skilljar.com/c/gsavjhuez2ss" },
      ],
    },
  ],

  education: [
    { what: { en: "Information Systems Engineering, 4th year, Beca Manuel Belgrano", es: "Ingeniería en Sistemas de Información, 4.º año, Beca Manuel Belgrano" }, where: "UTN, Facultad Regional Resistencia", when: "2023–" },
    { what: { en: "Backend AI Engineering track, as an intern", es: "Trayecto Backend AI Engineering, como pasante" }, where: "FlyRank AI", when: "2026", url: FLYRANK_CERTIFICATES.backend },
    { what: { en: "Front-end AI Engineering track, as an intern", es: "Trayecto Front-end AI Engineering, como pasante" }, where: "FlyRank AI", when: "2026", url: FLYRANK_CERTIFICATES.frontend },
    { what: { en: "AI Fluency track, as an intern", es: "Trayecto AI Fluency, como pasante" }, where: "FlyRank AI", when: "2026", url: FLYRANK_CERTIFICATES.fluency },
    { what: { en: "Generative AI Foundations (12 h)", es: "Generative AI Foundations (12 h)" }, where: "AWS Academy", when: "2026", url: "https://www.credly.com/badges/45460ab6-fbf3-4e7f-88d4-d617ce499073" },
    { what: { en: "Web Development: Python, Django, SQL, OOP and functional programming (200 h)", es: "Desarrollo Web: Python, Django, SQL, POO y programación funcional (200 h)" }, where: "Informatorio, Gobierno del Chaco", when: "2025", url: "https://campus-informatorio.chaco.gob.ar/mod/customcert/verify_certificate.php?code=8t2eyH3d4r&qrcode=1" },
    { what: { en: "Introduction to Programming: HTML, CSS, Git and GitHub (56 h)", es: "Introducción a la Programación: HTML, CSS, Git y GitHub (56 h)" }, where: "Informatorio, Gobierno del Chaco", when: "2025", url: "https://campus-informatorio.chaco.gob.ar/mod/customcert/verify_certificate.php?code=xCQI2jhhQb&qrcode=1" },
    { what: { en: "Yo puedo programar (16 h)", es: "Yo puedo programar (16 h)" }, where: "Junior Achievement Argentina · Microsoft", when: "2023" },
  ],
};
