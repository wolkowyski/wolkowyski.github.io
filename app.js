(function () {
  "use strict";

  const site = window.SITE;
  const STORAGE_KEY = "lang";
  const nodesEl = document.getElementById("nodes");
  const detailEl = document.getElementById("detail");
  const yearsEl = document.getElementById("years");
  const toolsEl = document.getElementById("tools");
  const eduEl = document.getElementById("edu");
  const academyEl = document.getElementById("academy-groups");
  const jobsEl = document.getElementById("jobs");

  let lang = pickLanguage();
  let selected = site.nodes[0].projects[0].id;

  // localStorage throws when the browser blocks storage (some privacy settings and
  // embedded views); the page must still work, it just won't remember the language.
  function loadLanguage() {
    try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
  }

  function saveLanguage(value) {
    try { localStorage.setItem(STORAGE_KEY, value); } catch { /* not remembered */ }
  }

  function pickLanguage() {
    const saved = loadLanguage();
    if (saved === "en" || saved === "es") return saved;
    return (navigator.language || "").toLowerCase().startsWith("es") ? "es" : "en";
  }

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (key === "text") node.textContent = value;
      else if (key === "class") node.className = value;
      else node.setAttribute(key, value);
    }
    for (const child of children || []) node.append(child);
    return node;
  }

  // Text fields are either a plain string or { en, es }
  function tr(value) {
    return typeof value === "string" ? value : value[lang];
  }

  function findProject(id) {
    for (const node of site.nodes) {
      const project = node.projects.find((p) => p.id === id);
      if (project) return { node, project };
    }
    return null;
  }

  function renderStaticText() {
    const ui = site.ui[lang];
    document.documentElement.lang = lang;
    document.title = ui.title;
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const value = ui[node.dataset.i18n];
      if (typeof value === "string") node.textContent = value;
    });
    // Links whose target depends on the language, such as the CV in English or Spanish.
    document.querySelectorAll("[data-i18n-href]").forEach((node) => {
      const value = ui[node.dataset.i18nHref];
      if (typeof value === "string") node.setAttribute("href", value);
    });
    document.querySelectorAll(".lang button").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.lang === lang));
    });
  }

  function renderNodes() {
    const ui = site.ui[lang];
    nodesEl.replaceChildren(
      ...site.nodes.map((node, index) => {
        const blocks = node.projects.map((project, i) =>
          el("button", {
            type: "button",
            class: "block",
            style: `--n:${index};--i:${i}`,
            "data-id": project.id,
            "aria-pressed": String(project.id === selected),
            "aria-controls": "detail",
          }, [el("span", { text: tr(project.title) })])
        );
        return el("div", { class: `node node--${node.id}` }, [
          el("div", { class: "node-label" }, [
            el("span", { class: "node-index", text: `${ui.node} ${index}` }),
            el("span", { class: "node-name", text: node.name[lang] }),
            el("span", { class: "node-count", text: ui.projectsIn(node.projects.length) }),
          ]),
          el("div", { class: "node-track", role: "group", "aria-label": node.name[lang] }, blocks),
        ]);
      })
    );
  }

  function renderDetail() {
    const ui = site.ui[lang];
    const found = findProject(selected);
    if (!found) return;
    const { node, project } = found;
    detailEl.className = `detail detail--${node.id}`;
    detailEl.replaceChildren(
      el("p", { class: "detail-kind", text: project.kind[lang] }),
      el("h3", { text: tr(project.title) }),
      el("p", { class: "detail-text", text: project.text[lang] }),
      // Team projects say which part was mine.
      ...(project.role ? [el("p", { class: "detail-role" }, [
        el("span", { class: "detail-role-label", text: `${ui.myPart}: ` }),
        project.role[lang],
      ])] : []),
      el("p", { class: "detail-stack" }, [
        el("span", { class: "detail-stack-label", text: `${ui.stack}: ` }),
        project.stack.join(", "),
      ]),
      el("ul", { class: "detail-links" },
        project.links.map((link) => el("li", {}, [el("a", { href: link.url, text: link[lang] })]))
      )
    );
  }

  function renderExperience() {
    const ui = site.ui[lang];
    jobsEl.replaceChildren(
      ...site.experience.map((job) =>
        el("li", { class: "job" }, [
          el("span", { class: "job-when", text: tr(job.when) }),
          el("div", { class: "job-body" }, [
            el("h3", { class: "job-role", text: tr(job.role) }),
            el("p", { class: "job-org", text: `${tr(job.org)} · ${tr(job.place)}` }),
            el("p", { class: "job-text", text: tr(job.text) }),
            ...(job.stack ? [el("p", { class: "job-stack" }, [
              el("span", { class: "job-stack-label", text: `${ui.stack}: ` }),
              job.stack.join(", "),
            ])] : []),
            ...(job.links ? [el("ul", { class: "job-links" },
              job.links.map((link) => el("li", {}, [el("a", { href: link.url, text: link[lang] })]))
            )] : []),
          ]),
        ])
      )
    );
  }

  function renderYears() {
    yearsEl.replaceChildren(
      ...site.years.map((entry) =>
        el("li", { class: "year" }, [
          el("span", { class: "year-number", text: entry.year }),
          el("ul", { class: "year-items" },
            entry.items.map((item) =>
              el("li", {}, [
                el("span", { class: "year-course", text: item.course }),
                el("a", { href: item.url, text: lang === "es" ? item.es : item.project }),
              ])
            )
          ),
        ])
      )
    );
  }

  function renderTools() {
    toolsEl.replaceChildren(
      ...site.tools.flatMap((tool) => [
        el("dt", { text: tool.term[lang] }),
        el("dd", { text: tool.value[lang] }),
      ])
    );
  }

  function renderEducation() {
    eduEl.replaceChildren(
      ...site.education.map((entry) =>
        el("li", {}, [
          el("span", { class: "edu-when", text: entry.when }),
          el("span", { class: "edu-what", text: entry.what[lang] }),
          el("span", { class: "edu-where" }, entry.url
            ? [entry.where, " · ", el("a", { href: entry.url, text: site.ui[lang].verify })]
            : [entry.where]),
        ])
      )
    );
  }

  // Dates are stored as YYYY-MM-DD; formatting in UTC keeps the same day in every time zone.
  function formatDate(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Intl.DateTimeFormat(lang === "es" ? "es-AR" : "en-US", {
      day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
    }).format(new Date(Date.UTC(y, m - 1, d)));
  }

  function certCard(course) {
    const ui = site.ui[lang];
    return el("li", { class: "cert", "data-id": course.id }, [
      el("img", {
        src: `academy/${course.id}.webp`,
        width: "480",
        height: "364",
        loading: "lazy",
        decoding: "async",
        alt: ui.certificateOf(course.title),
      }),
      el("span", { class: "cert-title", text: course.title }),
      el("span", { class: "cert-meta" }, [
        el("time", { datetime: course.date, text: formatDate(course.date) }),
        " · ",
        el("a", { href: course.url, text: ui.verify }),
        " · ",
        el("a", { href: `academy/${course.id}.pdf`, text: ui.pdf }),
      ]),
    ]);
  }

  function certGroup(id, name, courses) {
    return el("div", { class: `cert-group cert-group--${id}` }, [
      el("h3", { class: "cert-group-name" }, [
        name,
        el("span", { class: "cert-group-count", text: site.ui[lang].coursesIn(courses.length) }),
      ]),
      el("ul", { class: "certs" }, courses.map(certCard)),
    ]);
  }

  // The courses closest to backend work stay in view; the other 16 wait in a closed
  // <details>, so the section stays short and every certificate is still one click away.
  function renderAcademy() {
    const ui = site.ui[lang];
    const wasOpen = Boolean(academyEl.querySelector("details[open]"));
    const featured = site.academy.flatMap((group) => group.courses.filter((c) => c.featured));
    const rest = site.academy
      .map((group) => ({ group, courses: group.courses.filter((c) => !c.featured) }))
      .filter((entry) => entry.courses.length > 0);
    const restCount = rest.reduce((sum, entry) => sum + entry.courses.length, 0);
    const details = el("details", { class: "cert-rest" }, [
      el("summary", { text: ui.academyRest(restCount) }),
      ...rest.map((entry) => certGroup(entry.group.id, entry.group.name[lang], entry.courses)),
    ]);
    details.open = wasOpen; // switching the language keeps the list as the visitor left it
    academyEl.replaceChildren(certGroup("featured", ui.academyFeatured, featured), details);
  }

  function renderAll() {
    renderStaticText();
    renderExperience();
    renderNodes();
    renderDetail();
    renderYears();
    renderTools();
    renderEducation();
    renderAcademy();
  }

  nodesEl.addEventListener("click", (event) => {
    const block = event.target.closest(".block");
    if (!block || block.dataset.id === selected) return;
    selected = block.dataset.id;
    nodesEl.querySelectorAll(".block").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.id === selected));
    });
    renderDetail();
    detailEl.classList.remove("is-changing");
    void detailEl.offsetWidth; // restart the transition
    detailEl.classList.add("is-changing");
  });

  document.querySelector(".lang").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-lang]");
    if (!button || button.dataset.lang === lang) return;
    lang = button.dataset.lang;
    saveLanguage(lang);
    nodesEl.classList.add("is-rendered"); // the allocation animation plays only on first load
    renderAll();
  });

  renderAll();
})();
