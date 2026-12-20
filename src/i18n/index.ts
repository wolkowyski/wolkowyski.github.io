// The site is written in Spanish. en.json maps each Spanish text to its English version.
// Pages mark their texts in the markup and the English pages are translated when they are built:
//   data-t   each text directly inside the element
//   data-th  the element's whole inner HTML (text with links or bold inside)
//   data-ta  a comma-separated list of attributes, such as "aria-label,alt"
// Scripts translate what they draw with t() from src/scripts/i18n.js, which uses the same file.
import { parse, TextNode } from "node-html-parser";
import en from "./en.json";

export type Lang = "es" | "en";
export const LANGS: Lang[] = ["es", "en"];

const dict: Record<string, string> = en;
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

/** The English version of a Spanish text; `missing` collects the texts that have none. */
export function t(text: string, lang: Lang, missing?: Set<string>): string {
  if (lang === "es") return text;
  const key = norm(text);
  if (!key) return text;
  if (Object.hasOwn(dict, key)) return dict[key];
  if (/[a-záéíóúñ]/i.test(key)) missing?.add(key);
  return text;
}

const escText = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
// setAttribute escapes the quotes itself.
const escAttr = (s: string) => s.replace(/&/g, "&amp;");

/**
 * Where a link written in the pages goes. Pages write site paths as if the site lived at "/" in
 * Spanish ("/flyrank/", "/img/og-flyrank.png"); a built page needs the base path and, for a page in
 * English, its /en/ copy. Files (anything with an extension) exist once, for both languages.
 */
export function resolvePath(path: string, lang: Lang, base: string): string {
  // "/@vite/client" and the like: the dev server's own files.
  if (!path.startsWith("/") || /^\/[/@]/.test(path) || (base !== "/" && path.startsWith(base))) return path;
  const rest = path.slice(1);
  const isFile = /\.[a-z0-9]+$/i.test(rest.split(/[?#]/)[0]);
  return base + (isFile || lang === "es" ? "" : "en/") + rest;
}

/** The address of the same page in the other language. */
export const otherLangPath = (page: string, lang: Lang, base: string) => base + (lang === "es" ? "en/" : "") + page;

/**
 * Finishes a built page: translates the marked texts (English pages), points the links to the right
 * copy of each page, sets up the language buttons and removes the marks.
 */
export function finishPage(html: string, lang: Lang, base: string, page: string, missing: Set<string>): string {
  const root = parse(html, { comment: true, blockTextElements: { script: true, style: true, noscript: true } });
  // `astro dev` marks every element with where it was written; those marks are not part of the texts.
  for (const el of root.querySelectorAll("[data-astro-source-file]")) {
    el.removeAttribute("data-astro-source-file");
    el.removeAttribute("data-astro-source-loc");
  }
  const htmlEl = root.querySelector("html");
  const dual = htmlEl?.hasAttribute("data-dual");
  if (dual) {
    // One file for both languages: the English text goes beside the Spanish one, in data-en.
    htmlEl?.removeAttribute("data-dual");
    for (const el of root.querySelectorAll("[data-t]")) el.setAttribute("data-en", escAttr(t(el.text, "en", missing)));
    for (const el of root.querySelectorAll("[data-ta]"))
      for (const name of el.getAttribute("data-ta")!.split(",")) {
        const value = el.getAttribute(name);
        if (value != null) el.setAttribute("data-en-" + name, escAttr(t(value, "en", missing)));
      }
  }
  for (const el of root.querySelectorAll("[data-t]")) {
    for (const node of el.childNodes) {
      if (!(node instanceof TextNode) || !node.text.trim()) continue;
      const text = node.text;
      const lead = text.match(/^\s*/)![0],
        tail = text.match(/\s*$/)![0];
      node.rawText = escText(lead + t(text, lang, missing).trim() + tail);
    }
    el.removeAttribute("data-t");
  }
  for (const el of root.querySelectorAll("[data-th]")) {
    // Browsers write a no-break space as &nbsp; in innerHTML, and that is how the keys were written.
    if (lang === "en") el.set_content(t(el.innerHTML.replace(/\u00a0/g, "&nbsp;"), lang, missing));
    el.removeAttribute("data-th");
  }
  for (const el of root.querySelectorAll("[data-ta]")) {
    for (const name of el.getAttribute("data-ta")!.split(",")) {
      const value = el.getAttribute(name);
      if (value != null) el.setAttribute(name, escAttr(t(value, lang, missing)));
    }
    el.removeAttribute("data-ta");
  }
  for (const el of root.querySelectorAll("[data-href-en]")) {
    const href = el.getAttribute("data-href-en")!;
    if (lang === "en") el.setAttribute("href", href);
    // The 404 page swaps it in itself (not-found.js), as it does with the texts.
    else if (dual) el.setAttribute("data-en-href", resolvePath(href, "en", base));
    el.removeAttribute("data-href-en");
  }
  for (const el of root.querySelectorAll("[href], [src]")) {
    for (const name of ["href", "src"]) {
      const value = el.getAttribute(name);
      if (value) el.setAttribute(name, resolvePath(value, lang, base));
    }
  }
  // The CV downloads with a name that says whose it is and in which language; its address stays the one the
  // GitHub profile links to. The 404 page swaps in the English one itself, as it does with the link.
  const cvName = (href?: string) => {
    const m = /braian-wolkowyski-cv-(es|en)\.pdf$/.exec(href || "");
    return m && `Braian-Wolkowyski-CV-${m[1].toUpperCase()}.pdf`;
  };
  for (const el of root.querySelectorAll("a[href]")) {
    const name = cvName(el.getAttribute("href"));
    if (name) el.setAttribute("download", name);
    const englishName = cvName(el.getAttribute("data-en-href"));
    if (englishName) el.setAttribute("data-en-download", englishName);
  }
  // Each language button offers the other language. Its accessible name starts with the visible
  // text, so voice control finds the button by what it shows.
  const other: Lang = lang === "es" ? "en" : "es";
  for (const el of root.querySelectorAll("[data-lang-switch]")) {
    const long = el.getAttribute("data-lang-switch") === "long";
    const text = long ? (other === "en" ? "English" : "Español") : other.toUpperCase();
    el.set_content(text);
    el.setAttribute("lang", other);
    el.setAttribute("data-to", otherLangPath(page, lang, base));
    if (!long)
      el.setAttribute(
        "aria-label",
        text + ", " + (other === "en" ? "read this page in English" : "ver esta página en español"),
      );
  }
  return root.toString();
}

/** getStaticPaths of every page: the Spanish one at its path and its English copy under /en/. */
export const getLangPaths = () => [
  { params: { lang: undefined }, props: { lang: "es" as Lang } },
  { params: { lang: "en" }, props: { lang: "en" as Lang } },
];
