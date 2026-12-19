import { $, esc } from "./core.js";

/* The pill in the middle of the bar. When the top bar leaves the screen, the pill takes the language and
   the theme, and on pages with three sections or more, the section being read. */
function initPill() {
  const B = document.body;
  const bar = $(".hnav"),
    dock = $("#dock");
  if (!bar || !dock) return;
  new IntersectionObserver((es) => B.classList.toggle("bar-out", !es[0].isIntersecting)).observe(bar);
  const oLang = bar.querySelector("[data-lang-switch]"),
    oTh = bar.querySelector(".thb");
  const nx = document.createElement("span");
  nx.className = "nx";
  nx.innerHTML =
    '<button type="button" class="nlang" lang="' +
    oLang.lang +
    '">' +
    esc(oLang.textContent) +
    '</button><button type="button" class="thb" aria-label="' +
    esc(oTh.getAttribute("aria-label")) +
    '">' +
    oTh.innerHTML +
    "</button>";
  nx.addEventListener("click", (e) => {
    if (e.target.closest(".nlang")) oLang.click();
    else if (e.target.closest(".thb")) oTh.click();
  });
  dock.querySelector(".nmain").append(nx);
  addEventListener("themechange", () =>
    nx.querySelector(".thb").setAttribute("aria-pressed", oTh.getAttribute("aria-pressed")),
  );

  const secs = [...document.querySelectorAll("main section[aria-labelledby]")]
    .map((s) => ({ s, h: document.getElementById(s.getAttribute("aria-labelledby")) }))
    .filter((x) => x.h && x.h.tagName === "H2" && x.h.textContent.trim());
  if (secs.length < 3) return;
  B.classList.add("has-idx");
  const nsec = document.createElement("span");
  nsec.className = "nsec";
  nsec.setAttribute("aria-hidden", "true");
  dock.querySelector(".nmain").insertBefore(nsec, nx);
  let cur = -2,
    raf = 0;
  function update() {
    raf = 0;
    const line = innerHeight * 0.35;
    let i = -1;
    secs.forEach((x, k) => {
      if (x.s.offsetParent !== null && x.s.getBoundingClientRect().top <= line) i = k;
    });
    if (i === cur) return;
    cur = i;
    B.classList.toggle("idx-on", i >= 0);
    if (i >= 0) nsec.innerHTML = "<span>" + esc(secs[i].h.textContent.trim().replace(/[¿?]/g, "")) + "</span>";
  }
  const later = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  addEventListener("scroll", later, { passive: true });
  addEventListener("resize", later);
  update();
}
initPill();
