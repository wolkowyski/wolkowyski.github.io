import { prefersReducedMotion, whenReady } from "./core.js";

/* Entradas al bajar: títulos, textos e ítems de cada página aparecen una sola vez, al entrar en pantalla.
   Lo que ya se ve al cargar no se toca, y con movimiento reducido no corre. */
function revealOnScroll() {
  if (prefersReducedMotion() || !window.IntersectionObserver) return;
  const OWN_ENTRANCES = "#pview, .tour, .hero, .cmpmap, .eduyrs, .edumk, nav, footer";
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries)
        if (e.isIntersecting) {
          const el = e.target;
          observer.unobserve(el);
          if (el.hasAttribute("data-enter")) {
            el.classList.add("go");
            void el.offsetWidth;
            el.classList.remove("pre");
            continue;
          }
          el.classList.add("rvon");
          void el.offsetWidth;
          el.classList.remove("rvp");
          const done = () => {
            el.classList.remove("rv", "rvh", "rvon");
            el.removeEventListener("transitionend", end);
          };
          const end = (ev) => {
            if (ev.target === el) done();
          };
          el.addEventListener("transitionend", end);
          setTimeout(done, 2600);
        }
    },
    { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
  );
  const below = (el) => el.getBoundingClientRect().top > innerHeight;
  const prepare = (el, i, cls) => {
    if (el.closest(OWN_ENTRANCES) || !below(el)) return;
    el.classList.add(cls, "rvp");
    el.style.setProperty("--ri", Math.min(i, 7));
    observer.observe(el);
  };
  document.querySelectorAll("main h2, .close h2").forEach((el) => prepare(el, 0, "rvh"));
  document
    .querySelectorAll("main :is(h2,h3) + p, main h2 + div > p, .close .clede")
    .forEach((el) => prepare(el, 1, "rv"));
  document.querySelectorAll("main :is(ul,ol)").forEach((l) => {
    const items = [...l.children].filter((c) => c.tagName === "LI");
    if (items.length > 40) return;
    items.forEach((li, i) => prepare(li, i, "rv"));
  });
  document
    .querySelectorAll("main :is(.fold, .go, .facgo, #howgo, .labx svg, .mail, .cfacts)")
    .forEach((el, i) => prepare(el, el.classList.contains("fold") ? i : 2, "rv"));
  document.querySelectorAll("[data-enter]").forEach((el) => {
    if (below(el)) {
      el.classList.add("pre");
      observer.observe(el);
    }
  });
}
whenReady(revealOnScroll);
