import { $, esc, RM } from "./core.js";

/* mapa de competencias: cada una prende su línea y cuenta en el centro dónde la practico */
(function () {
  const box = $("#competencias");
  if (!box) return;
  const core = box.querySelector(".cmpcore"),
    sel = core.querySelector(".cmpsel"),
    lines = [...box.querySelectorAll(".cmplines line")],
    btns = [...box.querySelectorAll(".cmpb")];
  const lit = (k) =>
    lines.forEach((l) => l.classList.toggle("on", l.style.getPropertyValue("--k").trim() === String(k)));
  let cur = null;
  function pick(b) {
    cur = cur === b ? null : b;
    btns.forEach((x) => x.setAttribute("aria-pressed", String(x === cur)));
    core.classList.toggle("sel", !!cur);
    if (cur) {
      sel.innerHTML = "<b>" + esc(cur.querySelector("b").textContent) + "</b><small>" + esc(cur.dataset.x) + "</small>";
      lit(cur.parentNode.style.getPropertyValue("--k").trim());
    } else {
      sel.textContent = "";
      lit(-1);
    }
  }
  btns.forEach((b) => {
    b.addEventListener("click", () => pick(b));
    b.addEventListener("pointerenter", () => {
      if (!cur) lit(b.parentNode.style.getPropertyValue("--k").trim());
    });
    b.addEventListener("pointerleave", () => {
      if (!cur) lit(-1);
    });
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", e.clientX - r.left + "px");
      b.style.setProperty("--my", e.clientY - r.top + "px");
    });
  });
  if (RM() || !window.IntersectionObserver) return;
  for (const li of box.querySelectorAll(".cmpc")) {
    const c = +li.style.gridColumnStart || 2,
      r = +li.style.gridRowStart || 2;
    li.style.setProperty("--fx", (2 - c) * 60 + "px");
    li.style.setProperty("--fy", (2 - r) * 50 + "px");
  }
  const r = box.getBoundingClientRect();
  if (r.top < innerHeight * 0.9) return;
  box.classList.add("pre");
  const io = new IntersectionObserver(
    (es) => {
      if (es.some((e) => e.isIntersecting)) {
        io.disconnect();
        box.classList.add("go");
        void box.offsetWidth;
        box.classList.remove("pre");
      }
    },
    { threshold: 0.25 },
  );
  io.observe(box.querySelector(".cmpmap"));
})();
