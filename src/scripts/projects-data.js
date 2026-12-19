import { pageData } from "./page-data.js";

/* The portfolio's four areas and their 16 projects (src/data/areas.json and projects.json), in the page's language.
   Each area lists its projects and each project knows its area. */
export const AREAS = (pageData.areas ?? []).map((area) => ({ ...area, projects: [] }));
export const PROJECTS = (pageData.projects ?? []).map((data) => {
  const area = AREAS.find((a) => a.id === data.area);
  const project = { ...data, area };
  area.projects.push(project);
  return project;
});
export const PROJECT_ICONS = {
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
export const projectIcon = (id) =>
  PROJECT_ICONS[id]
    ? '<span class="pico" aria-hidden="true"><svg viewBox="0 0 24 24">' + PROJECT_ICONS[id] + "</svg></span>"
    : "";
export const projectById = (id) => PROJECTS.find((p) => p.id === id);
export const AREA_LINKS = { be: ["l1", "v1"], sy: ["l1", "v2"], fe: ["v1", "l2"], un: ["v2", "l2"] };
