// Language for the four pages. The pages are written in Spanish; en.js maps each
// Spanish text to its English version. The saved choice wins, else the browser's.
//   data-t   translate each text node directly inside the element
//   data-th  translate the element's whole inner HTML (for text with inline tags)
//   data-ta  comma-separated attributes to translate, such as "aria-label,alt"
// Scripts translate what they render with I18N.t(). A Spanish text with no English
// version is kept as it is and listed in I18N.missing (the tests check it stays empty).
(function () {
  const KEY = "lang";
  const norm = (s) => String(s).replace(/\s+/g, " ").trim();

  function pick() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "en" || saved === "es") return saved;
    } catch (e) { /* storage blocked: fall back to the browser */ }
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || "en"];
    return /^es\b/i.test(langs[0]) ? "es" : "en";
  }

  const lang = pick();
  const missing = new Set();
  const dict = window.EN || {};

  function t(text) {
    if (lang === "es" || text == null) return text;
    const key = norm(text);
    if (!key) return text;
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    if (/[a-záéíóúñ]/i.test(key)) missing.add(key);
    return text;
  }

  function translate(root) {
    if (lang === "es") return;
    root.querySelectorAll("[data-t]").forEach((el) => {
      for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) {
        const lead = n.nodeValue.match(/^\s*/)[0], tail = n.nodeValue.match(/\s*$/)[0];
        n.nodeValue = lead + t(n.nodeValue) + tail;
      }
    });
    root.querySelectorAll("[data-th]").forEach((el) => { el.innerHTML = t(el.innerHTML); });
    root.querySelectorAll("[data-ta]").forEach((el) => {
      for (const a of el.dataset.ta.split(",")) if (el.hasAttribute(a)) el.setAttribute(a, t(el.getAttribute(a)));
    });
  }

  function set(next) {
    try { localStorage.setItem(KEY, next); } catch (e) { /* the choice lasts for this visit only */ }
    location.reload();
  }

  document.documentElement.lang = lang;
  translate(document);
  // Every [data-lang-switch] offers the other language.
  document.querySelectorAll("[data-lang-switch]").forEach((b) => {
    const other = lang === "es" ? "en" : "es";
    b.lang = other;
    b.textContent = b.dataset.langSwitch === "long" ? (other === "en" ? "English" : "Español") : other.toUpperCase();
    // The name starts with the visible text, so voice control finds the button by what it shows.
    const say = other === "en" ? "read this page in English" : "ver esta página en español";
    if (b.dataset.langSwitch === "long") b.removeAttribute("aria-label");
    else b.setAttribute("aria-label", b.textContent + ", " + say);
    b.addEventListener("click", (e) => { e.preventDefault(); set(other); });
  });
  // Links whose target depends on the language, such as the CV.
  document.querySelectorAll("[data-href-en]").forEach((a) => { if (lang === "en") a.href = a.dataset.hrefEn; });

  window.I18N = { lang, t, translate, missing, set };
})();
