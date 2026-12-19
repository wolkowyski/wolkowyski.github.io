// Light and dark mode: follows the system until the visitor picks one; the choice is saved.

const R = document.documentElement,
  en = () => R.lang === "en";
const SVG =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><g class="su"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g><path class="mo" d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/></svg>';
const btns = [];
function apply(t, save) {
  R.dataset.theme = t;
  if (save)
    try {
      localStorage.setItem("theme", t);
    } catch (e) {}
  btns.forEach((b) => {
    b.setAttribute("aria-pressed", t === "dark");
    b.setAttribute("aria-label", en() ? "Dark mode" : "Modo oscuro");
  });
  // The color of the browser bar follows the chosen theme, except where the top of the page is always dark.
  document.querySelectorAll('meta[name="theme-color"]:not([data-fixed])').forEach((m) => {
    m.content = t === "dark" ? "#121715" : "#ecebe4";
  });
  dispatchEvent(new Event("themechange"));
}
document.querySelectorAll('[data-lang-switch]:not([data-lang-switch="long"])').forEach((l) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "thb";
  b.innerHTML = SVG;
  b.addEventListener("click", () => apply(R.dataset.theme === "dark" ? "light" : "dark", true));
  l.after(b);
  btns.push(b);
});
const mq = matchMedia("(prefers-color-scheme: dark)");
mq.addEventListener("change", (e) => {
  let s = null;
  try {
    s = localStorage.getItem("theme");
  } catch (x) {}
  if (!s) apply(e.matches ? "dark" : "light");
});
apply(R.dataset.theme || (mq.matches ? "dark" : "light"));
