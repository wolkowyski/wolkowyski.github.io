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
  const trackRowsEl = document.getElementById("track-rows");
  // Only on flyrank/: the home page has the elements above, the internship page these two.
  const trackNodesEl = document.getElementById("track-nodes");
  const trackListEl = document.getElementById("track-list");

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

  // Finds an item and its group by id: a project in its node, or a task in its track.
  function findIn(groups, key, id) {
    for (const group of groups) {
      const item = group[key].find((x) => x.id === id);
      if (item) return { group, item };
    }
    return null;
  }

  function renderStaticText() {
    const ui = site.ui[lang];
    document.documentElement.lang = lang;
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

  function linkList(className, links) {
    return el("ul", { class: className },
      links.map((link) => el("li", {}, [el("a", { href: link.url, text: link[lang] })]))
    );
  }

  // A node: a labelled strip of memory with one block per piece of work.
  function nodeStrip(id, index, name, count, blocks) {
    return el("div", { class: `node node--${id}` }, [
      el("div", { class: "node-label" }, [
        el("span", { class: "node-index", text: index }),
        el("span", { class: "node-name", text: name }),
        el("span", { class: "node-count", text: count }),
      ]),
      el("div", { class: "node-track", role: "group", "aria-label": name }, blocks),
    ]);
  }

  function renderNodes() {
    const ui = site.ui[lang];
    nodesEl.replaceChildren(
      ...site.nodes.map((node, index) => nodeStrip(node.id, `${ui.node} ${index}`, node.name[lang], ui.projectsIn(node.projects.length),
        node.projects.map((project, i) =>
          el("button", {
            type: "button",
            class: "block",
            style: `--n:${index};--i:${i}`,
            "data-id": project.id,
            "aria-pressed": String(project.id === selected),
            "aria-controls": "detail",
          }, [el("span", { text: tr(project.title) })])
        )))
    );
  }

  function renderDetail() {
    const ui = site.ui[lang];
    const found = findIn(site.nodes, "projects", selected);
    if (!found) return;
    const { group: node, item: project } = found;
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
      linkList("detail-links", project.links)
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
            ...(job.links ? [linkList("job-links", job.links)] : []),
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

  // FlyRank internship ----------------------------------------------

  const tracks = site.flyrank.tracks;
  const countOf = (tasks) => {
    const capstones = tasks.filter((t) => t.capstone).length;
    return { assignments: tasks.length - capstones, capstones };
  };
  const taskWhen = (task) => (task.week ? site.ui[lang].week(task.week) : formatDate(task.date));

  function trackCount(track) {
    const { assignments, capstones } = countOf(track.tasks);
    return site.ui[lang].trackCount(assignments, capstones);
  }

  // Both pages open the internship with the same summary line.
  function renderInternshipSummary() {
    document.getElementById("flyrank-summary").textContent = site.ui[lang].flyrankNote({
      tracks: tracks.length,
      ...countOf(tracks.flatMap((t) => t.tasks)),
      hours: site.flyrank.hours,
    });
  }

  // Home page: one row per track, with a small strip that previews its blocks.
  function renderTrackRows() {
    trackRowsEl.replaceChildren(
      ...tracks.map((track) =>
        el("li", { class: `track-row node--${track.id}` }, [
          el("a", { class: "track-row-name", href: `flyrank/#${track.id}`, text: track.name }),
          el("span", { class: "track-row-count", text: trackCount(track) }),
          el("span", { class: "track-row-strip", "aria-hidden": "true" },
            track.tasks.map((t) => el("i", { class: t.capstone ? "is-capstone" : "" }))),
        ])
      )
    );
  }

  function taskRow(task) {
    const ui = site.ui[lang];
    const alsoFor = tracks.filter((t) => t.sharedCapstone === task.id);
    return el("li", { class: `job task${task.capstone ? " task--capstone" : ""}`, id: task.id }, [
      el("span", { class: "job-when" }, [
        taskWhen(task),
        el("span", { class: `task-status task-status--${task.status}`, text: ui.status[task.status] }),
      ]),
      el("div", { class: "job-body" }, [
        ...(task.capstone ? [el("p", { class: "task-kind", text: ui.capstone })] : []),
        el("h3", { class: "job-role", text: task.title }),
        el("p", { class: "job-text", text: task.text[lang] }),
        ...alsoFor.map((t) => el("p", { class: "task-note", text: ui.alsoCounts(t.name) })),
        ...(task.links ? [linkList("job-links", task.links)] : []),
      ]),
    ]);
  }

  function trackSection(track) {
    const ui = site.ui[lang];
    const shared = track.sharedCapstone && findIn(tracks, "tasks", track.sharedCapstone);
    return el("section", { class: `track node--${track.id}`, id: track.id, "aria-labelledby": `${track.id}-title` }, [
      el("h2", { id: `${track.id}-title`, text: track.name }),
      el("p", { class: "track-status" }, [
        ...(track.current ? [`${ui.inProgress} `] : []),
        ui.qualified(formatDate(track.qualified)),
        ...(track.certificate ? [" · ", el("a", { href: track.certificate, text: ui.verifyCertificate })] : []),
      ]),
      ...(track.links ? [linkList("job-links", track.links)] : []),
      el("ol", { class: "jobs" }, track.tasks.map(taskRow)),
      ...(shared ? [el("p", { class: "track-shared" }, [
        `${ui.sharedLead} `,
        el("a", { href: `#${shared.item.id}`, text: shared.item.title }),
        ui.sharedTail(shared.group.name),
      ])] : []),
    ]);
  }

  function renderTrackNodes() {
    const ui = site.ui[lang];
    trackNodesEl.replaceChildren(
      ...tracks.map((track, index) => nodeStrip(track.id, `${ui.track} ${index + 1}`, track.name, trackCount(track),
        track.tasks.map((task, i) =>
          el("a", {
            class: `block block--task${task.capstone ? " block--capstone" : ""}`,
            href: `#${task.id}`,
            style: `--n:${index};--i:${i}`,
          }, [el("span", { class: "block-when", text: taskWhen(task) }), el("span", { text: task.title })])
        )))
    );
  }

  function renderTrackList() {
    trackListEl.replaceChildren(...tracks.map(trackSection));
  }

  // Each page has its own containers: a part is rendered only where its container is.
  function renderAll() {
    renderStaticText();
    renderInternshipSummary();
    [
      [jobsEl, renderExperience], [nodesEl, renderNodes], [detailEl, renderDetail], [yearsEl, renderYears],
      [toolsEl, renderTools], [eduEl, renderEducation], [academyEl, renderAcademy],
      [trackRowsEl, renderTrackRows], [trackNodesEl, renderTrackNodes], [trackListEl, renderTrackList],
    ].forEach(([container, render]) => container && render());
  }

  nodesEl?.addEventListener("click", (event) => {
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
    document.querySelector(".nodes").classList.add("is-rendered"); // the allocation animation plays only on first load
    renderAll();
  });

  renderAll();
})();
