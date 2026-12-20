import { $, prefersReducedMotion, reducedMotionQuery, copyText } from "./core.js";
import { t, lang } from "./i18n.js";

/* cierre: se enciende al entrar, copia el correo y manda la señal */
(function () {
  const section = $("#contacto"),
    copyButton = $("#copyM"),
    copyStatus = $("#cstat"),
    localTime = $("#ltime"),
    MAIL = "braianwolkowyski2005@gmail.com";
  if (!section || !section.querySelector(".cnet")) return;
  const timeFormat = new Intl.DateTimeFormat(lang === "es" ? "es-AR" : "en-US", {
    timeZone: "America/Buenos_Aires",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  let clockTimer = 0;
  const updateClock = () => {
    localTime.textContent = timeFormat.format(new Date());
  };
  updateClock();
  if (!prefersReducedMotion()) section.classList.add("arm");
  new IntersectionObserver(
    (es) => {
      for (const e of es) {
        if (e.isIntersecting) {
          updateClock();
          clearInterval(clockTimer);
          clockTimer = setInterval(updateClock, 30000);
          if (!section.classList.contains("lit")) {
            if (prefersReducedMotion()) section.classList.remove("arm");
            else requestAnimationFrame(() => section.classList.add("lit"));
          }
        } else clearInterval(clockTimer);
      }
    },
    { threshold: 0.35 },
  ).observe(section);
  /* los cuatro nodos flotan todo el tiempo y las líneas que los unen se curvan con ellos, como en la portada */
  const NODE_POINTS = [
      [140, 240],
      [860, 240],
      [140, 780],
      [860, 780],
    ],
    CENTER = [500, 500],
    nodeEls = [...section.querySelectorAll(".cn")],
    nodeLabels = [...section.querySelectorAll(".cnl")],
    lines = [...section.querySelectorAll(".cnet path.ln")],
    sparks = [...section.querySelectorAll(".cnet path.sp")];
  const PAIRS = [
    [0, 4],
    [1, 4],
    [2, 4],
    [3, 4],
    [0, 1],
    [2, 3],
  ];
  let frameId = 0,
    running = false,
    t0 = 0;
  const curve = (a, b, k, time) => {
    const mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2,
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      L = Math.hypot(dx, dy) || 1,
      w = Math.sin(time * 0.45 + k * 1.7) * 0.09 * L;
    return (
      "M" +
      a[0].toFixed(1) +
      " " +
      a[1].toFixed(1) +
      " Q" +
      (mx - (dy / L) * w).toFixed(1) +
      " " +
      (my + (dx / L) * w).toFixed(1) +
      " " +
      b[0].toFixed(1) +
      " " +
      b[1].toFixed(1)
    );
  };
  function frame(now) {
    frameId = 0;
    if (!running) return;
    if (!t0) t0 = now;
    const time = (now - t0) / 1000 + 3;
    const points = NODE_POINTS.map((p, i) => {
      const ph = i * 1.9;
      return [
        p[0] + 26 * Math.sin(time * 0.31 + ph) + 9 * Math.sin(time * 0.83 + ph * 2),
        p[1] + 22 * Math.cos(time * 0.27 + ph * 1.3) + 7 * Math.cos(time * 0.71 + ph),
      ];
    });
    points.push([CENTER[0] + 10 * Math.sin(time * 0.2), CENTER[1] + 8 * Math.cos(time * 0.23)]);
    points.slice(0, 4).forEach((q, i) => {
      for (const el of [nodeEls[i], nodeLabels[i]]) {
        el.style.setProperty("--x", q[0] / 10 + "%");
        el.style.setProperty("--y", q[1] / 10 + "%");
      }
    });
    PAIRS.forEach((pr, k) => lines[k].setAttribute("d", curve(points[pr[0]], points[pr[1]], k, time)));
    sparks.forEach((el, i) => el.setAttribute("d", curve(points[4], points[i], i, time)));
    frameId = requestAnimationFrame(frame);
  }
  const setRunning = (v) => {
    running = v && !prefersReducedMotion() && !document.hidden;
    section.classList.toggle("flow", running);
    if (running && !frameId) frameId = requestAnimationFrame(frame);
  };
  let visible = false;
  new IntersectionObserver((es) => {
    visible = es[0].isIntersecting;
    setRunning(visible);
  }).observe(section);
  document.addEventListener("visibilitychange", () => setRunning(visible));
  reducedMotionQuery.addEventListener("change", () => setRunning(visible));
  let resetTimer = 0;
  copyButton.addEventListener("click", async () => {
    const ok = await copyText(MAIL);
    clearTimeout(resetTimer);
    if (ok) {
      copyButton.classList.add("ok");
      copyButton.querySelector("span").textContent = t("Copiado");
      copyStatus.textContent = t("Correo copiado. Pegalo donde quieras.");
      if (!prefersReducedMotion()) {
        section.classList.remove("send");
        void section.offsetWidth;
        section.classList.add("send");
      }
      resetTimer = setTimeout(() => {
        copyButton.classList.remove("ok");
        copyButton.querySelector("span").textContent = t("Copiar correo");
        copyStatus.textContent = "";
        section.classList.remove("send");
      }, 2600);
    } else {
      copyStatus.textContent = t(
        "No pude copiarlo. Tocá el correo para abrir tu programa de mail, o seleccionalo y copialo.",
      );
      const r = document.createRange();
      r.selectNodeContents($("#mailA"));
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    }
  });
})();
