import { $, escapeHtml } from "./core.js";

/* The pill in the middle of the bar. When the top bar leaves the screen, the pill takes the language and
   the theme, and on pages with three sections or more, the section being read. */
function initPill() {
  const body = document.body;
  const bar = $(".hnav"),
    dock = $("#dock");
  if (!bar || !dock) return;
  new IntersectionObserver((es) => body.classList.toggle("bar-out", !es[0].isIntersecting)).observe(bar);
  const langButton = bar.querySelector("[data-lang-switch]"),
    themeButton = bar.querySelector(".thb");
  const extras = document.createElement("span");
  extras.className = "nx";
  extras.innerHTML =
    '<button type="button" class="nlang" lang="' +
    langButton.lang +
    '">' +
    escapeHtml(langButton.textContent) +
    '</button><button type="button" class="thb" aria-label="' +
    escapeHtml(themeButton.getAttribute("aria-label")) +
    '">' +
    themeButton.innerHTML +
    "</button>";
  extras.addEventListener("click", (e) => {
    if (e.target.closest(".nlang")) langButton.click();
    else if (e.target.closest(".thb")) themeButton.click();
  });
  dock.querySelector(".nmain").append(extras);
  addEventListener("themechange", () =>
    extras.querySelector(".thb").setAttribute("aria-pressed", themeButton.getAttribute("aria-pressed")),
  );

  const sections = [...document.querySelectorAll("main section[aria-labelledby]")]
    .map((s) => ({ s, h: document.getElementById(s.getAttribute("aria-labelledby")) }))
    .filter((x) => x.h && x.h.tagName === "H2" && x.h.textContent.trim());
  if (sections.length < 3) return;
  body.classList.add("has-idx");
  const sectionLabel = document.createElement("span");
  sectionLabel.className = "nsec";
  sectionLabel.setAttribute("aria-hidden", "true");
  dock.querySelector(".nmain").insertBefore(sectionLabel, extras);
  let currentSection = -2,
    raf = 0;
  function update() {
    raf = 0;
    const line = innerHeight * 0.35;
    let i = -1;
    sections.forEach((x, k) => {
      if (x.s.offsetParent !== null && x.s.getBoundingClientRect().top <= line) i = k;
    });
    if (i === currentSection) return;
    currentSection = i;
    body.classList.toggle("idx-on", i >= 0);
    if (i >= 0)
      sectionLabel.innerHTML = "<span>" + escapeHtml(sections[i].h.textContent.trim().replace(/[¿?]/g, "")) + "</span>";
  }
  const later = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  addEventListener("scroll", later, { passive: true });
  addEventListener("resize", later);
  update();
}
initPill();
