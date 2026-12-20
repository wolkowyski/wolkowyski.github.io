// Only with `npm run dev`: theme.js loads this file for ?tema=a, b or c, to try three transitions for the
// change between light and dark before choosing one. The built site never includes it.
//   a  a circle that grows from where the button was pressed
//   b  a soft fade from one set of colors to the other
//   c  a sweep from left to right with a soft edge
const root = document.documentElement;
const style = document.createElement("style");
// The page's own fade between pages (styles.css) stays out of these; each variant animates the new view itself.
style.textContent = `
.vt-theme::view-transition-old(root),
.vt-theme::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
.vt-theme-c::view-transition-new(root) {
  mask: linear-gradient(100deg, #000 40%, transparent 60%) 0 0 / 300% 100% no-repeat;
}`;
document.head.append(style);

let pointer = null;
addEventListener("pointerdown", (e) => (pointer = { x: e.clientX, y: e.clientY }), true);

export function withThemeTransition(variant, button, toggle) {
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches ||
    !["a", "b", "c"].includes(variant)
  )
    return toggle();
  const box = button.getBoundingClientRect();
  const { x, y } = pointer || { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  pointer = null;
  const classes = ["vt-theme", "vt-theme-" + variant];
  root.classList.add(...classes);
  const transition = document.startViewTransition(toggle);
  const pseudoElement = "::view-transition-new(root)";
  transition.ready
    .then(() => {
      if (variant === "a") {
        const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", pseudoElement },
        );
      } else if (variant === "b") {
        root.animate({ opacity: [0, 1] }, { duration: 700, easing: "ease", pseudoElement });
      } else {
        root.animate(
          { maskPosition: ["100% 0", "0 0"] },
          { duration: 750, easing: "cubic-bezier(0.6, 0, 0.3, 1)", pseudoElement },
        );
      }
    })
    .catch(() => {});
  transition.finished.catch(() => {}).finally(() => root.classList.remove(...classes));
}
