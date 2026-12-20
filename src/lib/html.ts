// For markup built as a string (set:html), where Astro does not escape: the same as escapeHtml in src/scripts/core.js.
export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
