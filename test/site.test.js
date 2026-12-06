// Opens index.html in a real browser (Chromium, through Playwright) and checks that
// the page renders every part of data.js in both languages, without JavaScript errors.
//   npm ci && npx playwright install chromium && npm test
// PAGE points to another copy of the page (for example the published site).
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require("playwright");

const PAGE_URL = process.env.PAGE || pathToFileURL(path.join(__dirname, "..", "index.html")).href;
let failures = 0, checks = 0;
function check(ok, name, detail = "") {
  checks++;
  if (ok) console.log("  ok    " + name);
  else { failures++; console.log(`  FAIL  ${name}${detail ? ": " + detail : ""}`); }
}

// Opens the page in a new context and collects JavaScript errors.
async function open(browser, options = {}, initScript, realFonts = false) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-US", ...options });
  if (initScript) await context.addInitScript(initScript);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    const where = m.location().url || "";
    if (m.type() === "error" && !/fonts\.(googleapis|gstatic)/.test(m.text() + where)) errors.push(m.text() + " " + where);
  });
  // The page has to work without Google Fonts (offline, or blocked). The width checks
  // load them, because the real font is wider than the fallback.
  if (!realFonts) await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto(PAGE_URL);
  if (realFonts) await page.evaluate(() => document.fonts.ready);
  return { context, page, errors };
}

(async () => {
  // CHANNEL=chrome uses an installed Google Chrome instead of the Playwright download.
  const browser = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});

  console.log("Content");
  const { context, page, errors } = await open(browser);
  const site = await page.evaluate(() => {
    const s = window.SITE;
    return {
      nodes: s.nodes.map((n) => ({ id: n.id, projects: n.projects.map((p) => ({ id: p.id, title: p.title, links: p.links.map((l) => l.url) })) })),
      years: s.years.reduce((sum, y) => sum + y.items.length, 0),
      tools: s.tools.length,
      education: s.education.length,
      uiKeys: { en: Object.keys(s.ui.en).sort(), es: Object.keys(s.ui.es).sort() },
      i18nKeys: [...document.querySelectorAll("[data-i18n]")].map((e) => e.dataset.i18n),
      missing: s.nodes.flatMap((n) => n.projects.flatMap((p) =>
        ["kind", "text"].flatMap((k) => ["en", "es"].filter((l) => !p[k] || !p[k][l]).map((l) => `${p.id}.${k}.${l}`))
          .concat(typeof p.title === "string" || (p.title.en && p.title.es) ? [] : [`${p.id}.title`])
          .concat(p.links.flatMap((l, i) => (l.en && l.es && l.url ? [] : [`${p.id}.links[${i}]`]))))),
    };
  });
  const total = site.nodes.reduce((sum, n) => sum + n.projects.length, 0);
  check(JSON.stringify(site.uiKeys.en) === JSON.stringify(site.uiKeys.es), "the English and Spanish interface texts have the same keys");
  check(site.i18nKeys.every((k) => site.uiKeys.en.includes(k)), "every data-i18n in index.html has a text", site.i18nKeys.filter((k) => !site.uiKeys.en.includes(k)).join(", "));
  check(site.missing.length === 0, "every project has its title, kind, text and links in both languages", site.missing.join(", "));
  const ids = site.nodes.flatMap((n) => n.projects.map((p) => p.id));
  check(new Set(ids).size === ids.length, "project ids are unique");
  const links = site.nodes.flatMap((n) => n.projects.flatMap((p) => p.links));
  check(links.every((u) => u.startsWith("https://")), "every project link is https", links.filter((u) => !u.startsWith("https://")).join(", "));

  check(await page.locator(".node").count() === site.nodes.length, `${site.nodes.length} nodes are drawn`);
  check(await page.locator(".block").count() === total, `${total} project blocks are drawn`);
  check(await page.locator(".years .year-items > li").count() === site.years, `${site.years} university entries`);
  check(await page.locator("#tools dt").count() === site.tools, `${site.tools} toolbox rows`);
  check(await page.locator("#edu > li").count() === site.education, `${site.education} education entries`);
  const certificates = await page.evaluate(() => window.SITE.education.filter((e) => e.url).map((e) => e.url));
  const shown = await page.$$eval("#edu a", (as) => as.map((a) => a.getAttribute("href")));
  check(shown.join() === certificates.join(), `${certificates.length} certificates link to their verification page`);
  const academy = await page.evaluate(() => window.SITE.academy.flatMap((g) => g.courses));
  const academyIds = academy.map((c) => c.id);
  check(academy.length === 20 && new Set(academyIds).size === 20, "20 Anthropic Academy courses, with unique ids");
  const badAcademy = academy.filter((c) => !/^https:\/\/verify\.skilljar\.com\/c\/[a-z0-9]{12}$/.test(c.url) || !/^2026-07-\d\d$/.test(c.date)
    || !["webp", "pdf"].every((ext) => require("fs").existsSync(path.join(__dirname, "..", "academy", `${c.id}.${ext}`))));
  check(badAcademy.length === 0, "every Anthropic Academy course has its Skilljar verification link, its date, and its thumbnail and PDF in academy/",
    badAcademy.map((c) => c.id).join(", "));
  const cards = await page.$$eval("#academy .cert", (lis) => lis.map((li) => ({
    id: li.dataset.id,
    alt: li.querySelector("img").getAttribute("alt"),
    links: [...li.querySelectorAll("a")].map((a) => a.getAttribute("href")),
  })));
  check(cards.length === academy.length && cards.every((c, i) => c.id === academyIds[i] && c.alt.includes(academy[i].title)
    && c.links.join() === `${academy[i].url},academy/${c.id}.pdf`),
    `${academy.length} certificate cards, each with its thumbnail, verification link and PDF`);
  check(await page.textContent("#academy time") === "Jul 28, 2026", "certificate dates keep their day in every time zone");
  const ogImage = await page.getAttribute('meta[property="og:image"]', "content");
  check(ogImage === "https://wolkowyski.github.io/og.png" && require("fs").existsSync(path.join(__dirname, "..", "og.png")), "og:image points to og.png, which is in the repository");

  let wrong = [];
  for (const node of site.nodes) {
    for (const project of node.projects) {
      await page.click(`.block[data-id="${project.id}"]`);
      const title = await page.textContent("#detail h3");
      const pressed = await page.getAttribute(`.block[data-id="${project.id}"]`, "aria-pressed");
      const hrefs = await page.$$eval("#detail .detail-links a", (as) => as.map((a) => a.getAttribute("href")));
      const expected = typeof project.title === "string" ? project.title : project.title.en;
      if (title !== expected || pressed !== "true" || hrefs.join() !== project.links.join()) wrong.push(project.id);
    }
  }
  check(wrong.length === 0, "clicking each block shows its title and links and marks it as pressed", wrong.join(", "));
  check(await page.locator('.block[aria-pressed="true"]').count() === 1, "only one block is pressed at a time");

  console.log("Languages");
  check(await page.getAttribute("html", "lang") === "en", "an English browser gets the page in English");
  const cvEn = await page.getAttribute("[data-i18n-href=cvUrl]", "href");
  await page.click('button[data-lang="es"]');
  check(await page.getAttribute("html", "lang") === "es", "the Español button switches <html lang>");
  check(await page.textContent("#topology-title") === "Proyectos" && (await page.title()).includes("Desarrollador"), "titles change to Spanish");
  check(await page.getAttribute('button[data-lang="es"]', "aria-pressed") === "true", "the Español button is marked as pressed");
  const cvLinks = { es: await page.getAttribute("[data-i18n-href=cvUrl]", "href") };
  check(/proyecto/.test(await page.textContent(".node-count")), "the node labels are translated");
  check(/curso/.test(await page.textContent(".cert-group-count")) && (await page.textContent("#academy time")).includes("jul"),
    "the certificate groups and dates are translated");
  check(cvEn.endsWith("-en.pdf") && cvLinks.es.endsWith("-es.pdf") && [cvEn, cvLinks.es].every((f) => require("fs").existsSync(path.join(__dirname, "..", f))),
    "the CV link opens the PDF in the page's language, and both PDFs are in the repository", `${cvEn}, ${cvLinks.es}`);
  await page.reload();
  check(await page.getAttribute("html", "lang") === "es", "the chosen language is kept after reloading");
  await context.close();

  const spanish = await open(browser, { locale: "es-AR" });
  check(await spanish.page.getAttribute("html", "lang") === "es", "a Spanish browser gets the page in Spanish");
  await spanish.context.close();

  // Some browsers throw on localStorage (blocked storage, some private modes).
  const noStorage = await open(browser, {}, () => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } });
  });
  check(await noStorage.page.locator(".block").count() === total, "the page renders when localStorage is blocked", noStorage.errors.join(" | "));
  await noStorage.page.click('button[data-lang="es"]').catch(() => {});
  check(await noStorage.page.getAttribute("html", "lang") === "es", "the language switch works without localStorage");
  await noStorage.context.close();

  console.log("Widths");
  // 320 px is the WCAG reflow width (1.4.10): a 1280 px screen at 400% zoom.
  for (const width of [1600, 1280, 1024, 800, 320]) {
    const wide = await open(browser, { viewport: { width, height: 900 } }, null, true);
    const extra = await wide.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(extra <= 0, `no sideways scroll at ${width} px`, `${extra}px wider`);
    await wide.context.close();
  }
  // Text at 200% (WCAG 1.4.4), as with a bigger default font in the browser settings.
  const bigText = await open(browser, { viewport: { width: 1280, height: 900 } }, null, true);
  const bigExtra = await bigText.page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
    return document.documentElement.scrollWidth - window.innerWidth;
  });
  check(bigExtra <= 0, "no sideways scroll with text at 200%", `${bigExtra}px wider`);
  await bigText.context.close();

  console.log("Phone");
  // No project name may stick out of its block, from the narrowest phone up.
  for (const width of [320, 360, 375, 414]) {
    const narrow = await open(browser, { viewport: { width, height: 800 } }, null, true);
    for (const lang of ["en", "es"]) {
      await narrow.page.click(`button[data-lang="${lang}"]`);
      await narrow.page.evaluate(() => Promise.all(document.getAnimations().map((x) => x.finished)));
      const sticking = await narrow.page.evaluate(() => [...document.querySelectorAll(".block")].filter((el) => {
        const box = el.getBoundingClientRect(); const right = box.right - parseFloat(getComputedStyle(el).paddingRight);
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const range = document.createRange(); range.selectNodeContents(walker.currentNode);
          if ([...range.getClientRects()].some((r) => r.right > right + 0.5)) return true;
        }
        return false;
      }).map((el) => el.textContent.trim()));
      check(sticking.length === 0, `project names fit their blocks at ${width} px (${lang})`, sticking.join(", "));
    }
    await narrow.context.close();
  }
  const phone = await open(browser, { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true }, null, true);
  const overflow = await phone.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(overflow <= 0, "no sideways scroll at 375 px", `${overflow}px wider`);
  await phone.page.tap(".block >> nth=-1");
  check((await phone.page.textContent("#detail h3")).length > 0, "tapping a block shows its detail");
  await phone.context.close();

  check(errors.length === 0 && spanish.errors.length === 0 && phone.errors.length === 0, "no JavaScript errors",
    [...errors, ...spanish.errors, ...phone.errors].join(" | "));
  await browser.close();
  console.log(`\n${checks} checks. Failures: ${failures}`);
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
