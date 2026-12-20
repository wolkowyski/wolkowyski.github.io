// Small helpers shared by every page.
export const $ = (s, r = document) => r.querySelector(s);
export const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const reducedMotionQuery = matchMedia("(prefers-reduced-motion: reduce)");
export const prefersReducedMotion = () => reducedMotionQuery.matches;
export const smoothstep = (a, b, x) => {
  x = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
// A transition inside the page: only the parts with a view-transition-name move; the class keeps the
// page-to-page fade of the root (styles.css) out of it. A transition started while another runs skips
// the first one, which rejects its promises.
let runningTransitions = 0;
export const withViewTransition = (fn) => {
  if (!document.startViewTransition || prefersReducedMotion()) return fn();
  const root = document.documentElement;
  runningTransitions++;
  root.classList.add("vt-in-page");
  const transition = document.startViewTransition(fn);
  for (const p of [transition.ready, transition.updateCallbackDone]) p.catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (--runningTransitions === 0) root.classList.remove("vt-in-page");
    });
};
export const docTop = (el) => el.getBoundingClientRect().top + scrollY;
export const goTo = (el, offset = 0) => {
  if (el) scrollTo({ top: docTop(el) - offset, behavior: prefersReducedMotion() ? "auto" : "smooth" });
};
// Runs fn once the page's scripts have drawn their content.
export const whenReady = (fn) =>
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", fn) : setTimeout(fn);

/* Copies a text; where the Clipboard API is not allowed, through a hidden text area. */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    /* falls back below */
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;opacity:0;top:0;left:0";
  document.body.appendChild(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    /* the caller shows how to copy it by hand */
  }
  area.remove();
  return copied;
}
