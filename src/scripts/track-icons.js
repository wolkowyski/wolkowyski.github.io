// The icons of the three FlyRank tracks, in their order: for the page itself (flyrank/index.astro) and flyrank.js.
const TRACK_ICONS = [
  '<path d="M4 12h3l2-6 3 12 2-6h6"/>',
  '<path d="M12 3l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4M4 17l8 4 8-4"/>',
  '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4M9 8.5l-2 2 2 2M15 8.5l2 2-2 2"/>',
];
export const trackIcon = (i, extraClass) =>
  '<svg class="tic' +
  (extraClass ? " " + extraClass : "") +
  '" viewBox="0 0 24 24" aria-hidden="true">' +
  TRACK_ICONS[i] +
  "</svg>";
