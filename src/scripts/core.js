// Small helpers shared by every page.
export const $ = (s, r = document) => r.querySelector(s);
export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const RMQ = matchMedia("(prefers-reduced-motion: reduce)");
export const RM = () => RMQ.matches;
export const sm = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
// A transition started while another runs skips the first one, which rejects its promises.
export const vt = (fn) => {
  if (!document.startViewTransition || RM()) return fn();
  const tr = document.startViewTransition(fn);
  for (const p of [tr.ready, tr.finished, tr.updateCallbackDone]) p.catch(() => {});
};
export const docTop = (el) => el.getBoundingClientRect().top + scrollY;
export const goTo = (el, offset = 0) => {
  if (el) scrollTo({ top: docTop(el) - offset, behavior: RM() ? "auto" : "smooth" });
};
// Runs fn once the page's scripts have drawn their content.
export const whenReady = (fn) =>
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : setTimeout(fn);
