import { $, RM, RMQ } from "./core.js";
import { t, lang } from "./i18n.js";

/* cierre: se enciende al entrar, copia el correo y manda la señal */
(function () {
  const box = $("#contacto"),
    btn = $("#copyM"),
    st = $("#cstat"),
    lt = $("#ltime"),
    MAIL = "braianwolkowyski2005@gmail.com";
  if (!box || !box.querySelector(".cnet")) return;
  const fmt = new Intl.DateTimeFormat(lang === "es" ? "es-AR" : "en-US", {
    timeZone: "America/Buenos_Aires",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  let tm = 0;
  const tick = () => {
    lt.textContent = fmt.format(new Date());
  };
  tick();
  if (!RM()) box.classList.add("arm");
  new IntersectionObserver(
    (es) => {
      for (const e of es) {
        if (e.isIntersecting) {
          tick();
          clearInterval(tm);
          tm = setInterval(tick, 30000);
          if (!box.classList.contains("lit")) {
            if (RM()) box.classList.remove("arm");
            else requestAnimationFrame(() => box.classList.add("lit"));
          }
        } else clearInterval(tm);
      }
    },
    { threshold: 0.35 },
  ).observe(box);
  /* los cuatro nodos flotan todo el tiempo y las líneas que los unen se curvan con ellos, como en la portada */
  const P = [
      [140, 240],
      [860, 240],
      [140, 780],
      [860, 780],
    ],
    O = [500, 500],
    cns = [...box.querySelectorAll(".cn")],
    cnl = [...box.querySelectorAll(".cnl")],
    ln = [...box.querySelectorAll(".cnet path.ln")],
    sp = [...box.querySelectorAll(".cnet path.sp")];
  const PAIRS = [
    [0, 4],
    [1, 4],
    [2, 4],
    [3, 4],
    [0, 1],
    [2, 3],
  ];
  let fr = 0,
    on = false,
    t0 = 0;
  const curve = (a, b, k, t) => {
    const mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2,
      dx = b[0] - a[0],
      dy = b[1] - a[1],
      L = Math.hypot(dx, dy) || 1,
      w = Math.sin(t * 0.45 + k * 1.7) * 0.09 * L;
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
    fr = 0;
    if (!on) return;
    if (!t0) t0 = now;
    const t = (now - t0) / 1000 + 3;
    const Q = P.map((p, i) => {
      const ph = i * 1.9;
      return [
        p[0] + 26 * Math.sin(t * 0.31 + ph) + 9 * Math.sin(t * 0.83 + ph * 2),
        p[1] + 22 * Math.cos(t * 0.27 + ph * 1.3) + 7 * Math.cos(t * 0.71 + ph),
      ];
    });
    Q.push([O[0] + 10 * Math.sin(t * 0.2), O[1] + 8 * Math.cos(t * 0.23)]);
    Q.slice(0, 4).forEach((q, i) => {
      for (const el of [cns[i], cnl[i]]) {
        el.style.setProperty("--x", q[0] / 10 + "%");
        el.style.setProperty("--y", q[1] / 10 + "%");
      }
    });
    PAIRS.forEach((pr, k) => ln[k].setAttribute("d", curve(Q[pr[0]], Q[pr[1]], k, t)));
    sp.forEach((el, i) => el.setAttribute("d", curve(Q[4], Q[i], i, t)));
    fr = requestAnimationFrame(frame);
  }
  const run = (v) => {
    on = v && !RM() && !document.hidden;
    box.classList.toggle("flow", on);
    if (on && !fr) fr = requestAnimationFrame(frame);
  };
  let seen = false;
  new IntersectionObserver((es) => {
    seen = es[0].isIntersecting;
    run(seen);
  }).observe(box);
  document.addEventListener("visibilitychange", () => run(seen));
  RMQ.addEventListener("change", () => run(seen));
  async function copyText(t) {
    try {
      await navigator.clipboard.writeText(t);
      return true;
    } catch (_) {}
    const ta = document.createElement("textarea");
    ta.value = t;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {}
    ta.remove();
    return ok;
  }
  let back = 0;
  btn.addEventListener("click", async () => {
    const ok = await copyText(MAIL);
    clearTimeout(back);
    if (ok) {
      btn.classList.add("ok");
      btn.querySelector("span").textContent = t("Copiado");
      st.textContent = t("Correo copiado. Pegalo donde quieras.");
      if (!RM()) {
        box.classList.remove("send");
        void box.offsetWidth;
        box.classList.add("send");
      }
      back = setTimeout(() => {
        btn.classList.remove("ok");
        btn.querySelector("span").textContent = t("Copiar correo");
        st.textContent = "";
        box.classList.remove("send");
      }, 2600);
    } else {
      st.textContent = t("No pude copiarlo. Tocá el correo para abrir tu programa de mail, o seleccionalo y copialo.");
      const r = document.createRange();
      r.selectNodeContents($("#mailA"));
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    }
  });
})();
