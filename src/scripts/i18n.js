// The language of the page and t() for the texts that scripts draw. The page itself was translated
// when it was built (src/middleware.ts); the dictionary is only downloaded on English pages.
const BASE = import.meta.env.BASE_URL;
export const lang = document.documentElement.lang === "en" ? "en" : "es";
const dict = lang === "en" ? (await import("../i18n/en.json")).default : {};
const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const reported = new Set();

export function t(text) {
  if (lang === "es" || text == null) return text;
  const key = norm(text);
  if (!key) return text;
  if (Object.hasOwn(dict, key)) return dict[key];
  // A Spanish text with no English version stays in Spanish; the tests fail on this error.
  if (/[a-záéíóúñ]/i.test(key) && !reported.has(key)) {
    reported.add(key);
    console.error("Missing English text: " + key);
  }
  return text;
}

/* t() with {name} placeholders: tf("Ver los {n} en el mapa", { n: 5 }) */
export const tf = (s, v) => t(s).replace(/\{(\w+)\}/g, (_, k) => v[k]);

export const formatDate = (d, long) => {
  const [y, m, dd] = d.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "es" ? "es-AR" : "en-US", {
    day: "numeric",
    month: long ? "long" : "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(Date.UTC(y, m - 1, dd));
};

/** A site path ("/flyrank/#x", "/img/a.webp") as a link of this page: base path, and /en/ for pages in English. */
export function href(path) {
  const rest = path.replace(/^\//, "");
  const isFile = /\.[a-z0-9]+$/i.test(rest.split(/[?#]/)[0]);
  return BASE + (isFile || lang === "es" ? "" : "en/") + rest;
}

// The language buttons go to the same page in the other language and remember the choice.
document.addEventListener("click", (e) => {
  const b = e.target.closest && e.target.closest("[data-lang-switch]");
  if (!b || !b.dataset.to) return;
  e.preventDefault();
  try {
    localStorage.setItem("lang", b.lang);
  } catch (x) {
    /* the choice lasts for this visit only */
  }
  location.href = b.dataset.to + location.hash;
});
