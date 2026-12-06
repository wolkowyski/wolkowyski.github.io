// All page content, in English and Spanish. app.js renders it.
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
        en: "Completed the Backend AI Engineering and AI Fluency tracks: backend services, data pipelines and LLM workflows. My capstone, CompetitorWatch API, ingests a competitor's catalog page by page, normalizes prices and stock, caches the raw pages and upserts the results, with signed, expiring tokens on the write routes.",
        es: "Completé los trayectos Backend AI Engineering y AI Fluency: servicios backend, pipelines de datos y flujos con LLMs. Mi proyecto final, CompetitorWatch API, ingiere el catálogo de un competidor página por página, normaliza precios y stock, guarda las páginas en caché y hace upsert de los resultados, con tokens firmados y con vencimiento en las rutas que modifican datos.",
      },
      stack: ["Python", "FastAPI", "SQLite", "JWT"],
      links: [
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
    { what: { en: "Backend AI Engineering track, as an intern", es: "Trayecto Backend AI Engineering, como pasante" }, where: "FlyRank AI", when: "2026", url: "https://internship.flyrank.ai/verify/FR-D11-17E5A-519AB?first_name=Braian" },
    { what: { en: "AI Fluency track, as an intern", es: "Trayecto AI Fluency, como pasante" }, where: "FlyRank AI", when: "2026", url: "https://internship.flyrank.ai/verify/FR-D11-C2310-32E8F?first_name=Braian" },
    { what: { en: "Generative AI Foundations (12 h)", es: "Generative AI Foundations (12 h)" }, where: "AWS Academy", when: "2026", url: "https://www.credly.com/badges/45460ab6-fbf3-4e7f-88d4-d617ce499073" },
    { what: { en: "Web Development: Python, Django, SQL, OOP and functional programming (200 h)", es: "Desarrollo Web: Python, Django, SQL, POO y programación funcional (200 h)" }, where: "Informatorio, Gobierno del Chaco", when: "2025", url: "https://campus-informatorio.chaco.gob.ar/mod/customcert/verify_certificate.php?code=8t2eyH3d4r&qrcode=1" },
    { what: { en: "Introduction to Programming: HTML, CSS, Git and GitHub (56 h)", es: "Introducción a la Programación: HTML, CSS, Git y GitHub (56 h)" }, where: "Informatorio, Gobierno del Chaco", when: "2025", url: "https://campus-informatorio.chaco.gob.ar/mod/customcert/verify_certificate.php?code=xCQI2jhhQb&qrcode=1" },
    { what: { en: "Yo puedo programar (16 h)", es: "Yo puedo programar (16 h)" }, where: "Junior Achievement Argentina · Microsoft", when: "2023" },
  ],
};
