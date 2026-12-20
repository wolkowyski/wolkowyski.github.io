// Opens the built site (dist/, from `npm run build`) in a real browser (Chromium, through Playwright),
// in Spanish and in English, and checks what a visitor gets: every text in the page's language, links
// that lead somewhere, the views of each page, phone width, dark mode and accessibility (axe).
//   npm ci && npx playwright install chromium && npm run build && npm test
// CHANNEL=chrome uses an installed Google Chrome instead of the Playwright download.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { dev } from "astro";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const PAGES = [
  ["portfolio", ""],
  ["flyrank", "flyrank/"],
  ["facultad", "facultad/"],
  ["laboratorio", "laboratorio/"],
  ["sobre-mi", "sobre-mi/"],
  ["proyectos", "proyectos/"],
  ["contacto", "contacto/"],
];

/* ---------- the built site, served the way GitHub Pages serves it ---------- */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".pdf": "application/pdf",
  ".xml": "application/xml",
  ".txt": "text/plain",
};
function fileFor(urlPath) {
  let file = path.join(DIST, decodeURIComponent(urlPath));
  if (!file.startsWith(DIST)) return null;
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
  return fs.existsSync(file) ? file : null;
}
const server = http.createServer((req, res) => {
  const file = fileFor(new URL(req.url, "http://x").pathname);
  res.writeHead(file ? 200 : 404, {
    "Content-Type": MIME[file ? path.extname(file) : ".html"] || "application/octet-stream",
  });
  fs.createReadStream(file || path.join(DIST, "404.html")).pipe(res);
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;
const urlOf = (page, lang) => `${ORIGIN}/${lang === "en" ? "en/" : ""}${page}`;

let failures = 0,
  checks = 0;
function check(ok, name, detail = "") {
  checks++;
  if (ok) console.log("  ok    " + name);
  else {
    failures++;
    console.log(`  FAIL  ${name}${detail ? ": " + detail : ""}`);
  }
}

// Opens a page with a language already chosen (so the first-visit redirect stays out of the way)
// and collects JavaScript errors, including the "Missing English text" ones.
async function open(browser, url, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-US", ...options });
  await context.addInitScript(() => {
    try {
      if (!localStorage.getItem("lang"))
        localStorage.setItem("lang", location.pathname.startsWith("/en/") ? "en" : "es");
    } catch (e) {
      /* storage blocked */
    }
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto(url);
  await page.waitForTimeout(300);
  return { context, page, errors };
}

// Every view a visitor can reach, so every text a script draws goes through the translation.
// The pages are opened with reduced motion here, so each click redraws at once.
const tap = (page, selector, k = 0) =>
  page.evaluate(([s, i]) => document.querySelectorAll(s)[i]?.click(), [selector, k]);
async function clickAll(page, selector) {
  const n = await page.locator(selector).count();
  for (let i = 0; i < n; i++) await tap(page, selector, i);
}
const EXERCISE = {
  portfolio: async (page) => {
    for (let i = 0; i < 16; i++) {
      await tap(page, '#vsw [data-v="map"]');
      await tap(page, "#pview .cell", i);
    }
    await tap(page, '#vsw [data-v="index"]');
    await tap(page, '#vsw [data-v="stack"]');
    await tap(page, "[data-alltech]");
    await clickAll(page, "#pview [data-tech]");
    await clickAll(page, "#folds [data-pile]");
  },
  flyrank: async (page) => {
    for (let k = 0; k < 3; k++) {
      await tap(page, "#tabs .tab", k);
      await clickAll(page, "#viz [data-i]");
    }
  },
  facultad: async (page) => {
    await clickAll(page, ".ucell");
    await clickAll(page, "[data-y]");
    await tap(page, '[data-uv="area"]');
    await tap(page, '[data-uv="year"]');
  },
  laboratorio: (page) => clickAll(page, ".lqroom"),
  "sobre-mi": (page) => clickAll(page, "#folds [data-pile]"),
  proyectos: async (page) => {
    await clickAll(page, "#wf button, #wo button");
    const n = await page.locator("#wall .wc").count();
    for (let i = 0; i < n; i++) {
      await page.evaluate((k) => document.querySelectorAll("#wall .wc")[k].click(), i);
      await clickAll(page, ".gbox .gthumbs button");
      await page.evaluate(() => document.querySelector(".gbox").close());
    }
  },
  contacto: (page) => tap(page, "#copyM"),
};

// One menu on every page: the monogram, the CV and the language in the bar (no internship link: FlyRank is
// linked from the content), the pill with About, Projects and Contact, and no menu link to the home page's map.
async function sameMenu(page) {
  const menu = await page.evaluate(() => ({
    monogram: document.querySelectorAll(".hnav .me").length,
    bar: [...document.querySelectorAll(".hnav nav a")].map((a) => new URL(a.href).pathname.replace(/^\/(en\/)?/, "")),
    pill: [...document.querySelectorAll("#dock .nmain > a")].map((a) =>
      new URL(a.href).pathname.replace(/^\/(en\/)?/, ""),
    ),
    toMap: [...document.querySelectorAll(".hnav a, #dock a, .ffoot a, .nfl a")]
      .map((a) => a.getAttribute("href"))
      .filter((h) => /#proyectos$/.test(h)),
  }));
  const ok =
    menu.monogram === 1 &&
    menu.bar.length === 1 &&
    /^cv\/braian-wolkowyski-cv-(es|en)\.pdf$/.test(menu.bar[0]) &&
    menu.pill.join() === "sobre-mi/,proyectos/,contacto/" &&
    menu.toMap.length === 0;
  return { ...menu, ok, detail: JSON.stringify(menu) };
}

const browser = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});
const missingText = (errors) => errors.filter((e) => e.startsWith("Missing English text"));

for (const lang of ["en", "es"]) {
  console.log(lang === "en" ? "English" : "Spanish");
  for (const [name, page0] of PAGES) {
    const { context, page, errors } = await open(browser, urlOf(page0, lang), { reducedMotion: "reduce" });
    check((await page.evaluate(() => document.documentElement.lang)) === lang, `${name}: <html lang> is ${lang}`);
    await EXERCISE[name](page);
    await page.waitForTimeout(400);
    const missing = missingText(errors);
    check(missing.length === 0, `${name}: every text has its English version`, missing.slice(0, 5).join(" | "));
    const hrefs = await page.evaluate(() => [...new Set([...document.querySelectorAll("a[href]")].map((a) => a.href))]);
    const own = hrefs.filter((h) => h.startsWith(ORIGIN)).map((h) => new URL(h).pathname);
    const lost = own.filter((p) => !fileFor(p));
    check(lost.length === 0, `${name}: links to this site lead to a page or a file`, lost.join(", "));
    const wrongLang = own.filter((p) => !/\.[a-z0-9]+$/i.test(p) && p.startsWith("/en/") !== (lang === "en"));
    check(
      wrongLang.length === 0,
      `${name}: links to other pages stay in ${lang === "en" ? "English" : "Spanish"}`,
      wrongLang.join(", "),
    );
    const dup = await page.evaluate(() => {
      const n = {};
      for (const e of document.querySelectorAll("[id]")) n[e.id] = (n[e.id] || 0) + 1;
      return Object.keys(n).filter((k) => n[k] > 1);
    });
    check(dup.length === 0, `${name}: no id is used twice`, dup.join(", "));
    const head = await page.evaluate(() => ({
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      es: document.querySelector('link[hreflang="es"]')?.href,
      en: document.querySelector('link[hreflang="en"]')?.href,
    }));
    check(
      head.es && head.en && head.canonical === (lang === "en" ? head.en : head.es),
      `${name}: canonical and hreflang point to both copies`,
      JSON.stringify(head),
    );
    const menu = await sameMenu(page);
    check(menu.ok, `${name}: the same bar and pill as every page, and "Proyectos" leads to /proyectos/`, menu.detail);
    check(errors.length === 0, `${name}: no JavaScript errors`, errors.join(" | "));
    await context.close();
  }
}

console.log("Portfolio");
{
  const { context, page, errors } = await open(browser, urlOf("", "en"));
  const counts = await page.evaluate(() => ({
    nodes: document.querySelectorAll("#pview .node").length,
    cells: document.querySelectorAll("#pview .cell").length,
  }));
  check(counts.nodes === 4 && counts.cells === 16, "the map shows 4 areas and 16 projects", JSON.stringify(counts));
  const shots = await page.$$eval("#pview .shot-pv", (els) => els.map((e) => getComputedStyle(e).backgroundImage));
  check(
    shots.length >= 3 && shots.every((b) => /url\(/.test(b)),
    "the project screenshots are shown",
    JSON.stringify(shots),
  );
  await page.click("#pview .cell >> nth=0");
  await page.waitForSelector("#det", { timeout: 3000 }).catch(() => {});
  check((await page.locator("#det").count()) === 1, "a project opens its detail");
  await page.click('#vsw [data-v="index"]');
  await page.waitForTimeout(300);
  check((await page.locator("#pview .irow").count()) === 16, "the index lists the 16 projects");
  await page.click('#vsw [data-v="stack"]');
  await page.waitForTimeout(300);
  check(
    (await page.locator("#pview [data-tech]").count()) >= 10 && (await page.locator("#pview .stkp .irow").count()) > 0,
    "Stack lists the technologies and the projects of the chosen one",
  );
  const dock = await page.$$eval(".dock a", (as) => as.map((a) => a.getAttribute("href")).join());
  check(
    dock === "/en/sobre-mi/,/en/proyectos/,/en/contacto/",
    "the bar leads to About, Projects and Contact in English",
    dock,
  );
  await page.click('#folds [data-pile="an"]');
  const academy = await page.$$eval("#clist a", (as) => as.map((a) => a.getAttribute("href")));
  check(
    academy.filter((h) => /^https:\/\/verify\.skilljar\.com\/c\/[a-z0-9]{12}$/.test(h)).length === 20,
    "the Anthropic Academy folder links its 20 verifications",
  );
  check(
    academy.filter((h) => h.startsWith("/academy/")).every((h) => fileFor(h)),
    "the highlighted courses open their PDF in academy/",
  );
  await page.click('#folds [data-pile="fr"]');
  check(
    (await page.locator('#clist a[href="/en/flyrank/#f-cert"]').count()) === 3,
    "the FlyRank folder leads to the internship certificates",
  );
  const updated = (await page.textContent("#updated")).trim();
  check(
    /^Updated on [A-Z][a-z]+ \d{1,2}, \d{4}\.$/.test(updated),
    "the footer date comes from the last commit",
    updated,
  );
  const cv = await page.getAttribute(".hcta a[href*='/cv/']", "href");
  check(
    (await page.getAttribute(".hcta a[href*='/cv/']", "download")) === "Braian-Wolkowyski-CV-EN.pdf",
    "the English CV downloads as Braian-Wolkowyski-CV-EN.pdf",
  );
  // The GitHub profile links to this exact address, so the file must keep its name and folder.
  check(
    cv === "/cv/braian-wolkowyski-cv-en.pdf" && fileFor(cv),
    "the CV button opens the English CV at /cv/braian-wolkowyski-cv-en.pdf",
    cv,
  );
  const ld = await page.$eval('script[type="application/ld+json"]', (s) => s.textContent);
  let person = null;
  try {
    person = JSON.parse(ld);
  } catch (e) {
    /* checked below */
  }
  check(
    person && person["@type"] === "Person" && !/@/.test(JSON.stringify(person.email || "")),
    "the search engine card is valid JSON and has no email",
  );
  await page.goto(urlOf("#academy", "en"));
  await page.waitForTimeout(1500);
  const academyLink = await page.evaluate(() => ({
    open: document.querySelector('#folds [data-pile="an"]').getAttribute("aria-expanded"),
    top: Math.round(document.getElementById("certificados").getBoundingClientRect().top),
  }));
  check(
    academyLink.open === "true" && Math.abs(academyLink.top) < 200,
    "#academy (the link in the CV and the GitHub profile) opens the Anthropic Academy folder",
    JSON.stringify(academyLink),
  );
  await page.goto(urlOf("#p-vitales", "en"));
  await page.waitForTimeout(700);
  check(
    /EcoSys Vitales/.test(await page.textContent("#pview")) &&
      (await page.locator('#pview .row[aria-pressed="true"]').count()) === 1,
    "#p-vitales opens that project",
  );
  check(errors.length === 0, "no JavaScript errors while browsing", errors.join(" | "));
  await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click(".hnav [data-lang-switch]")]);
  check(
    (await page.evaluate(() => document.documentElement.lang)) === "es" && new URL(page.url()).pathname === "/",
    "the language button opens the same page in Spanish",
    page.url(),
  );
  await page.goto(urlOf("flyrank/", "es"));
  check(
    new URL(page.url()).pathname === "/flyrank/",
    "the chosen language is remembered: a Spanish page stays in Spanish",
    page.url(),
  );
  await context.close();
}

console.log("First visit");
for (const [locale, expected] of [
  ["en-US", "/en/"],
  ["es-AR", "/"],
]) {
  const context = await browser.newContext({ locale });
  const page = await context.newPage();
  await page.goto(urlOf("", "es"));
  await page.waitForLoadState("load");
  check(
    new URL(page.url()).pathname === expected,
    `a first visit with a browser in ${locale} lands on ${expected}`,
    page.url(),
  );
  await context.close();
}

console.log("Projects page");
{
  const { context, page, errors } = await open(browser, urlOf("proyectos/", "es"));
  const shown = () => page.$$eval("#wall .wc", (cs) => cs.filter((c) => c.getBoundingClientRect().height > 0).length);
  check((await shown()) === 16, "projects: the wall shows the 16 projects");
  await page.click('#wf [data-fa="sy"]');
  await page.waitForTimeout(400);
  check((await shown()) === 2, "projects: the Sistemas filter really hides the other cards", String(await shown()));
  await page.click('#wo [data-fo="university"]');
  await page.waitForTimeout(400);
  check((await shown()) === 0, "projects: area and origin filters combine");
  await page.click('#wf [data-fa="all"]');
  await page.click('#wo [data-fo="all"]');
  await page.waitForTimeout(400);
  const hs = await page.$$eval("#wall .wc", (cs) => [
    ...new Set(cs.map((c) => Math.round(c.getBoundingClientRect().height))),
  ]);
  check(hs.length === 1, "projects: every card has the same height", hs.join(","));
  await page.click("#w-numa");
  await page.waitForTimeout(400);
  check(
    await page.evaluate(() => document.querySelector(".gbox").open),
    "projects: a card opens the project with its screenshots",
  );
  check(
    (await page.locator(".gbox .gthumbs button").count()) === 5,
    "projects: Monitor NUMA shows the 5 screenshots of its README",
  );
  await page.keyboard.press("Escape");
  // Inventario's screenshot follows the theme, and its alt text and caption follow the screenshot.
  const inventario = () =>
    page.evaluate(() => ({
      alt: document.querySelector(".gbox .gfig img").alt,
      caption: document.querySelector(".gbox .gfig figcaption").textContent,
    }));
  await page.evaluate(() => {
    if (document.documentElement.dataset.theme === "dark") document.querySelector(".hnav .thb").click();
    document.querySelector('[data-p="inventario"]').click();
  });
  await page.waitForTimeout(300);
  const light = await inventario();
  await page.evaluate(() => document.querySelector(".hnav .thb").click());
  await page.waitForTimeout(300);
  const dark = await inventario();
  check(
    light.alt === "Interfaz en tema claro" &&
      light.caption === light.alt &&
      dark.alt === "Interfaz en tema oscuro" &&
      dark.caption === dark.alt,
    "projects: Inventario's alt text and caption follow the theme, also with the viewer open",
    JSON.stringify({ light, dark }),
  );
  await page.keyboard.press("Escape");
  await page.click('[data-so="area"]');
  await page.waitForTimeout(400);
  check((await page.locator("#wall .wgh").count()) === 4, "projects: sorting by area adds one heading per area");
  check(errors.length === 0, "projects: no JavaScript errors", errors.join(" | "));
  await context.close();
}

console.log("FlyRank");
{
  const { context, page, errors } = await open(browser, urlOf("flyrank/#tr-backend", "en"));
  const tabs = await page.$$eval("#tabs .tab", (ts) => ts.map((t) => t.getAttribute("aria-selected")));
  check(tabs.join() === "false,true,false", "#tr-backend opens the Backend track", tabs.join());
  await page.goto(urlOf("flyrank/#fe-shader", "en"));
  await page.waitForTimeout(300);
  check(/Signature Hero/.test(await page.textContent("#fdet")), "#fe-shader opens that assignment");
  check((await page.locator("#cases .case").count()) === 3, "the three cases are drawn");
  await page.click('#fmode [data-m="list"]');
  const rows = [];
  for (let k = 0; k < 3; k++) {
    await page.locator("#tabs .tab").nth(k).click();
    rows.push(await page.locator("#viz .frow, .flist .frow").count());
  }
  check(rows.join() === "6,6,15", "the list view shows the 6, 6 and 15 assignments of the three tracks", rows.join());
  check(
    (await page.locator('#certs a[href^="https://internship.flyrank.ai/verify/"]').count()) === 3,
    "each track links its certificate",
  );
  check(errors.length === 0, "no JavaScript errors", errors.join(" | "));
  await context.close();
}

console.log("Facultad");
{
  const { context, page, errors } = await open(browser, urlOf("facultad/", "en"));
  check((await page.locator(".ucell").count()) === 36, "the 36 subjects of the plan are drawn");
  check((await page.locator(".ucell.gh").count()) === 8, "8 subjects have a project");
  await page.click(".ucell.gh >> nth=0");
  const links = await page.$$eval("#udet a", (as) => as.map((a) => a.href));
  check(
    links.length > 0 && links.every((h) => h.startsWith("https://github.com/wolkowyski/")),
    "a subject links its projects on GitHub",
    links.join(", "),
  );
  check(
    (await page.locator('a[href="https://www.frre.utn.edu.ar/carreras/Carreras_de_Grado/ISI/"]').count()) === 1,
    "the page links the official curriculum",
  );
  check(errors.length === 0, "no JavaScript errors", errors.join(" | "));
  await context.close();
}

console.log("Laboratorio");
{
  const { context, page, errors } = await open(browser, urlOf("laboratorio/", "en"));
  check((await page.locator(".lqroom").count()) === 5, "the map has its 5 rooms");
  check((await page.textContent("#lqTotal")).trim() === "110", "the rooms add up to 110 computers");
  await page.click(".lqroom >> nth=0");
  const plan = await page.evaluate(() => ({
    boxes: document.querySelectorAll("#lqdet .lqpc").length,
    said: parseInt(document.querySelector("#lqdet .n").textContent, 10),
  }));
  check(plan.boxes > 0 && plan.boxes === plan.said, "a room shows one box per computer", JSON.stringify(plan));
  const text = await page.evaluate(() => document.documentElement.outerHTML);
  check(
    !/@|\b\d{7,8}\b|\+54/.test(text.replace(/https?:\/\/\S+/g, "").replace(/<script[\s\S]*?<\/script>/g, "")),
    "the lab page shows no email, ID or phone number",
  );
  check(errors.length === 0, "no JavaScript errors", errors.join(" | "));
  await context.close();
}

console.log("Not found");
{
  const { context, page } = await open(browser, urlOf("no-existe/", "es"), { locale: "es-AR" });
  check(
    (await page.textContent("h1")).trim() === "Nodo no encontrado",
    "an address that does not exist shows the 404 page",
  );
  await page.goto(urlOf("no-existe/", "en"));
  check((await page.textContent("h1")).trim() === "Node not found", "under /en/ the 404 page is in English");
  const menu = await sameMenu(page);
  const cvDownload = await page.getAttribute(".hnav .ns", "download");
  check(
    menu.ok && menu.bar[0].endsWith("-en.pdf") && cvDownload === "Braian-Wolkowyski-CV-EN.pdf",
    "the 404 page has the same menu, with the English CV",
    menu.detail + " " + cvDownload,
  );
  await context.close();
}

console.log("Phone width, reduced motion");
for (const [name, page0] of PAGES) {
  const { context, page, errors } = await open(browser, urlOf(page0, "es"), {
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(over <= 0, `${name}: no sideways scroll at 375 px`, `${over}px wider`);
  const nav = await page.$$eval(
    ".dock a, .hnav .ns",
    (as) => as.filter((a) => a.getBoundingClientRect().width > 0).length,
  );
  check(nav >= 3, `${name}: the menu links are there on a phone`, `${nav} shown`);
  if (name === "facultad") {
    check(
      (await page.getAttribute('[data-y="2026"]', "aria-pressed")) === "true",
      "facultad: with reduced motion the plan opens on 4th year",
    );
    await page.click(".ucell >> nth=30");
    check(
      (await page.locator(".uslot #udet").count()) === 1,
      "facultad: on a phone the detail opens under the tapped subject",
    );
  }
  check(errors.length === 0, `${name}: no JavaScript errors with reduced motion`, errors.join(" | "));
  await context.close();
}

console.log("Dark mode");
for (const [name, page0] of PAGES) {
  const { context, page, errors } = await open(browser, urlOf(page0, "en"), { colorScheme: "dark" });
  check(
    (await page.evaluate(() => document.documentElement.dataset.theme)) === "dark",
    `${name}: follows the system's dark mode`,
  );
  await page.click(".thb >> nth=0");
  // The new colors arrive in a view transition (theme.js), once the old page has been captured.
  check(
    await page
      .waitForFunction(() => document.documentElement.dataset.theme === "light", null, { timeout: 2000 })
      .then(
        () => true,
        () => false,
      ),
    `${name}: the sun and moon button switches to light`,
  );
  check(errors.length === 0, `${name}: no JavaScript errors in dark mode`, errors.join(" | "));
  await context.close();
}

// Only serious and critical problems fail the run; the rest is printed so it can be fixed later.
console.log("Accessibility (axe)");
for (const [name, page0, scheme] of PAGES.flatMap((p) => [
  [...p, "light"],
  [p[0] + " dark", p[1], "dark"],
])) {
  const { context, page } = await open(browser, urlOf(page0, "es"), { reducedMotion: "reduce", colorScheme: scheme });
  // The number on each certificate folder repeats the count written under it and is hidden from screen readers: decoration.
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .exclude(".fold .fr")
    .analyze();
  const bad = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
  for (const v of violations)
    console.log(
      `        ${v.impact} ${v.id} (${v.nodes.length}): ${v.nodes
        .slice(0, 3)
        .map((n) => n.target.join(" "))
        .join(" | ")}`,
    );
  check(bad.length === 0, `${name}: axe finds no serious accessibility problem`, bad.map((v) => v.id).join(", "));
  await context.close();
}

// `npm run dev` marks every element with its source file; the translation has to look past those marks.
console.log("Dev server");
{
  const devServer = await dev({ root: ROOT, server: { port: 0, host: "127.0.0.1" }, logLevel: "silent" });
  const { context, page, errors } = await open(browser, `http://127.0.0.1:${devServer.address.port}/en/`);
  check(
    (await page.evaluate(() => document.documentElement.lang)) === "en" &&
      /Handmade with Astro/.test(await page.textContent(".sfoot")),
    "npm run dev serves /en/ in English",
  );
  check(errors.length === 0, "dev: no missing English text or other errors", errors.join(" | "));
  await context.close();
  await devServer.stop();
}

await browser.close();
server.close();
console.log(`\n${checks - failures} of ${checks} checks passed`);
process.exit(failures ? 1 : 0);
