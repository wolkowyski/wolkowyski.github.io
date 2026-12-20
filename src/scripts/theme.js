// Light and dark mode: follows the system until the visitor picks one; the choice is saved.

const root = document.documentElement,
  isEnglish = () => root.lang === "en";
const ICON =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><g class="su"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g><path class="mo" d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/></svg>';
const buttons = [];
function applyTheme(t, save) {
  root.dataset.theme = t;
  if (save)
    try {
      localStorage.setItem("theme", t);
    } catch (e) {}
  buttons.forEach((b) => {
    b.setAttribute("aria-pressed", t === "dark");
    b.setAttribute("aria-label", isEnglish() ? "Dark mode" : "Modo oscuro");
  });
  // The color of the browser bar follows the chosen theme, except where the top of the page is always dark.
  document.querySelectorAll('meta[name="theme-color"]:not([data-fixed])').forEach((m) => {
    m.content = t === "dark" ? "#121715" : "#ecebe4";
  });
  dispatchEvent(new Event("themechange"));
}
const toggleTheme = () => applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
let pointer = null;
addEventListener("pointerdown", (e) => (pointer = { x: e.clientX, y: e.clientY }), true);
// The new colors grow as a circle from where the button was pressed (from its center with the keyboard).
function switchTheme(button) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return toggleTheme();
  const box = button.getBoundingClientRect();
  const { x, y } = pointer || { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  pointer = null;
  root.classList.add("vt-theme");
  const transition = document.startViewTransition(toggleTheme);
  transition.ready
    .then(() => {
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
  transition.finished.catch(() => {}).finally(() => root.classList.remove("vt-theme"));
}
document.querySelectorAll('[data-lang-switch]:not([data-lang-switch="long"])').forEach((l) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "thb";
  b.innerHTML = ICON;
  b.addEventListener("click", () => switchTheme(b));
  l.after(b);
  buttons.push(b);
});
const systemDark = matchMedia("(prefers-color-scheme: dark)");
systemDark.addEventListener("change", (e) => {
  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (x) {}
  if (!saved) applyTheme(e.matches ? "dark" : "light");
});
applyTheme(root.dataset.theme || (systemDark.matches ? "dark" : "light"));
