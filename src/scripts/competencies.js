import { $, escapeHtml, prefersReducedMotion } from "./core.js";

/* mapa de competencias: cada una prende su línea y cuenta en el centro dónde la practico */
(function () {
  const section = $("#competencias");
  if (!section) return;
  const core = section.querySelector(".cmpcore"),
    selectedText = core.querySelector(".cmpsel"),
    lines = [...section.querySelectorAll(".cmplines line")],
    buttons = [...section.querySelectorAll(".cmpb")];
  const lightLines = (k) =>
    lines.forEach((l) => l.classList.toggle("on", l.style.getPropertyValue("--k").trim() === String(k)));
  let selected = null;
  function pick(b) {
    selected = selected === b ? null : b;
    buttons.forEach((x) => x.setAttribute("aria-pressed", String(x === selected)));
    core.classList.toggle("sel", !!selected);
    if (selected) {
      selectedText.innerHTML =
        "<b>" +
        escapeHtml(selected.querySelector("b").textContent) +
        "</b><small>" +
        escapeHtml(selected.dataset.x) +
        "</small>";
      lightLines(selected.parentNode.style.getPropertyValue("--k").trim());
    } else {
      selectedText.textContent = "";
      lightLines(-1);
    }
  }
  buttons.forEach((b) => {
    b.addEventListener("click", () => pick(b));
    b.addEventListener("pointerenter", () => {
      if (!selected) lightLines(b.parentNode.style.getPropertyValue("--k").trim());
    });
    b.addEventListener("pointerleave", () => {
      if (!selected) lightLines(-1);
    });
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", e.clientX - r.left + "px");
      b.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });
  if (prefersReducedMotion() || !window.IntersectionObserver) return;
  for (const li of section.querySelectorAll(".cmpc")) {
    const c = +li.style.gridColumnStart || 2,
      r = +li.style.gridRowStart || 2;
    li.style.setProperty("--fx", (2 - c) * 60 + "px");
    li.style.setProperty("--fy", (2 - r) * 50 + "px");
  }
  const r = section.getBoundingClientRect();
  if (r.top < innerHeight * 0.9) return;
  section.classList.add("pre");
  const observer = new IntersectionObserver(
    (es) => {
      if (es.some((e) => e.isIntersecting)) {
        observer.disconnect();
        section.classList.add("go");
        void section.offsetWidth;
        section.classList.remove("pre");
      }
    },
    { threshold: 0.25 },
  );
  observer.observe(section.querySelector(".cmpmap"));
})();
