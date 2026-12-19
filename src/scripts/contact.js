import { $, prefersReducedMotion, copyText } from "./core.js";
import { t, lang } from "./i18n.js";

/* The contact page: copying the email, the time in Resistencia and the lines from the initials to each channel. */
function initContact() {
  const page = $(".ctmain");
  if (!page) return;
  const MAIL = "braianwolkowyski2005@gmail.com",
    copyButton = $("#copyM"),
    copyStatus = $("#cstat");
  let resetTimer = 0;
  copyButton.addEventListener("click", async () => {
    const ok = await copyText(MAIL);
    clearTimeout(resetTimer);
    if (ok) {
      copyButton.classList.add("ok");
      copyButton.querySelector("span").textContent = t("Copiado");
      copyStatus.textContent = t("Correo copiado. Pegalo donde quieras.");
      resetTimer = setTimeout(() => {
        copyButton.classList.remove("ok");
        copyButton.querySelector("span").textContent = t("Copiar correo");
        copyStatus.textContent = "";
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

  /* la hora en Resistencia y el sol (o la luna) sobre el arco del día */
  const localTime = $("#ltime"),
    dayArc = $("#ctday"),
    sunDot = $("#ctsun");
  const timeFormat = new Intl.DateTimeFormat(lang === "es" ? "es-AR" : "en-US", {
    timeZone: "America/Buenos_Aires",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  function updateClock() {
    const s = timeFormat.format(new Date());
    localTime.textContent = s;
    const [h, m] = s.split(":").map(Number),
      x = (h % 24) + m / 60;
    let cx,
      cy,
      night = x < 6 || x >= 20;
    if (!night) {
      const f = Math.PI * (1 - (x - 6) / 14);
      cx = 160 + 130 * Math.cos(f);
      cy = 100 - 86 * Math.sin(f);
    } else {
      const u = ((x - 20 + 24) % 24) / 10,
        f = Math.PI * u;
      cx = 160 + 130 * Math.cos(f);
      cy = 100 + 30 * Math.sin(f);
    }
    sunDot.setAttribute("cx", cx.toFixed(1));
    sunDot.setAttribute("cy", cy.toFixed(1));
    dayArc.classList.toggle("night", night);
  }
  updateClock();
  setInterval(updateClock, 30000);

  /* en pantallas anchas los cuatro canales cuelgan del centro con líneas que se mueven como en la portada */
  const network = $(".ctnet"),
    linesSvg = $("#ctsvg"),
    channels = [...page.querySelectorAll(".ctch li")];
  let raf = 0,
    t0 = 0,
    geometry = null;
  function measure() {
    const box = network.getBoundingClientRect();
    if (!box.width) {
      geometry = null;
      return;
    }
    linesSvg.setAttribute("viewBox", "0 0 " + box.width.toFixed(0) + " " + box.height.toFixed(0));
    const center = [box.width / 2, box.height / 2];
    geometry = {
      center,
      ends: channels.map((li) => {
        const r = li.getBoundingClientRect();
        const cx = r.left + r.width / 2 - box.left,
          cy = r.top + r.height / 2 - box.top;
        return [
          cx + (center[0] - cx) * (r.width / 2 / Math.max(1, Math.abs(center[0] - cx))) * 0.9,
          cy + (center[1] - cy) * (r.height / 2 / Math.max(1, Math.abs(center[1] - cy))) * 0.9,
        ];
      }),
    };
    linesSvg.innerHTML =
      geometry.ends
        .map((_, i) => '<path class="ln" style="--g:' + getComputedStyle(channels[i]).getPropertyValue("--g") + '"/>')
        .join("") +
      '<circle class="hub" cx="' +
      center[0] +
      '" cy="' +
      center[1] +
      '" r="34"/><text class="hubt" x="' +
      center[0] +
      '" y="' +
      (center[1] + 7) +
      '" text-anchor="middle">BW</text>';
    draw(0);
  }
  function draw(s) {
    if (!geometry) return;
    const { center, ends } = geometry,
      ps = linesSvg.querySelectorAll("path");
    ends.forEach((end, i) => {
      const mx = (center[0] + end[0]) / 2,
        my = (center[1] + end[1]) / 2,
        dx = end[0] - center[0],
        dy = end[1] - center[1],
        L = Math.hypot(dx, dy) || 1,
        w = Math.sin(s * 0.45 + i * 1.7) * 0.1 * L;
      ps[i].setAttribute(
        "d",
        "M" +
          center[0] +
          " " +
          center[1] +
          " Q" +
          (mx - (dy / L) * w).toFixed(1) +
          " " +
          (my + (dx / L) * w).toFixed(1) +
          " " +
          end[0].toFixed(1) +
          " " +
          end[1].toFixed(1),
      );
    });
  }
  /* línea viva: la tarjeta bajo el mouse o con el foco ilumina su línea */
  const highlightChannel = (i) => {
    linesSvg.querySelectorAll(".ln").forEach((l, k) => {
      l.classList.toggle("on", k === i);
      l.classList.toggle("dim", i >= 0 && k !== i);
    });
    if (!raf && geometry) draw(t0 ? (performance.now() - t0) / 1000 : 0);
  };
  channels.forEach((li, i) => {
    li.addEventListener("pointerenter", () => highlightChannel(i));
    li.addEventListener("pointerleave", () => highlightChannel(-1));
    li.addEventListener("focusin", () => highlightChannel(i));
    li.addEventListener("focusout", () => highlightChannel(-1));
  });
  function loop(now) {
    raf = 0;
    if (!geometry || prefersReducedMotion() || document.hidden) return;
    if (!t0) t0 = now;
    draw((now - t0) / 1000);
    raf = requestAnimationFrame(loop);
  }
  function start() {
    measure();
    if (geometry && !prefersReducedMotion() && !raf) raf = requestAnimationFrame(loop);
  }
  addEventListener("resize", start);
  document.addEventListener("visibilitychange", start);
  if (document.fonts) document.fonts.ready.then(start);
  start();
}
initContact();
