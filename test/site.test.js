// Opens the four pages (index.html, flyrank/, facultad/, laboratorio/) in a real browser
// (Chromium, through Playwright), in English and in Spanish, and checks that every text has
// its English version, that relative links point to files of the repository, and that
// nothing throws a JavaScript error.
//   npm ci && npx playwright install chromium && npm test
// PAGE points to another copy of the home page (for example the published site).
const fs = require("fs");
const { fileURLToPath, pathToFileURL } = require("url");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const PAGE_URL = process.env.PAGE || pathToFileURL(path.join(ROOT, "index.html")).href;
const at = (p) => new URL(p, PAGE_URL).href;
const PAGES = [
  ["portfolio", at("index.html")],
  ["flyrank", at("flyrank/index.html")],
  ["facultad", at("facultad/index.html")],
  ["laboratorio", at("laboratorio/index.html")],
];
// Opens every view a visitor can reach, so every text that a script renders goes through the translation.
const EXERCISE = {
  portfolio: () => {
    for (const p of ALL) openP(p.id);
    view = "index"; render();
    for (const b of document.querySelectorAll("#folds [data-pile]")) b.click();
  },
  flyrank: () => {
    for (let c = 0; c < T.length; c++) { cur = c; renderTrack(false); T[c].tasks.forEach((_, i) => select(i, false)); }
  },
  facultad: () => {
    for (const b of document.querySelectorAll(".ucell")) { b.click(); b.click(); }
    for (const y of [2023, 2024, 2025, 2026, 2027]) UNI.setYear(y, false);
    document.querySelector('[data-uv="area"]').click();
    document.querySelector('[data-uv="year"]').click();
  },
  laboratorio: () => { for (const b of document.querySelectorAll(".lqroom")) b.click(); },
};

// A relative link must point to a file of the repository (checked on local copies).
function resolves(href, base) {
  const url = new URL(href, base);
  url.hash = ""; url.search = "";
  return url.protocol !== "file:" || fs.existsSync(fileURLToPath(url) + (url.pathname.endsWith("/") ? "index.html" : ""));
}
let failures = 0, checks = 0;
function check(ok, name, detail = "") {
  checks++;
  if (ok) console.log("  ok    " + name);
  else { failures++; console.log(`  FAIL  ${name}${detail ? ": " + detail : ""}`); }
}

// Opens a page in a new context with the language saved, and collects JavaScript errors.
async function open(browser, url, lang, options = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-US", ...options });
  if (lang) await context.addInitScript((l) => { try { if (!localStorage.getItem("lang")) localStorage.setItem("lang", l); } catch (e) { /* storage blocked */ } }, lang);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    const where = m.location().url || "";
    if (m.type() === "error" && !/fonts\.(googleapis|gstatic)/.test(m.text() + where)) errors.push(m.text() + " " + where);
  });
  // The pages have to work without Google Fonts (offline, or blocked).
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.abort());
  await page.goto(url);
  await page.waitForTimeout(300);
  return { context, page, errors };
}

(async () => {
  // CHANNEL=chrome uses an installed Google Chrome instead of the Playwright download.
  const browser = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});

  for (const lang of ["en", "es"]) {
    console.log(lang === "en" ? "English" : "Spanish");
    for (const [name, url] of PAGES) {
      const { context, page, errors } = await open(browser, url, lang);
      check((await page.evaluate(() => document.documentElement.lang)) === lang, `${name}: <html lang> is ${lang}`);
      await page.evaluate(`(${EXERCISE[name]})()`);
      await page.waitForTimeout(400);
      const missing = await page.evaluate(() => [...window.I18N.missing]);
      check(missing.length === 0, `${name}: every text has its English version`, missing.slice(0, 5).join(" | "));
      const hrefs = await page.evaluate(() => [...new Set([...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")))]);
      const bad = hrefs.filter((h) => !/^(https?:|mailto:|#)/.test(h) && !resolves(h, url));
      check(bad.length === 0, `${name}: relative links point to files that exist`, bad.join(", "));
      const dup = await page.evaluate(() => { const n = {}; for (const e of document.querySelectorAll("[id]")) n[e.id] = (n[e.id] || 0) + 1; return Object.keys(n).filter((k) => n[k] > 1); });
      check(dup.length === 0, `${name}: no id is used twice`, dup.join(", "));
      check(errors.length === 0, `${name}: no JavaScript errors`, errors.join(" | "));
      await context.close();
    }
  }

  console.log("Portfolio");
  {
    const { context, page, errors } = await open(browser, PAGES[0][1], "en");
    const counts = await page.evaluate(() => ({ nodes: document.querySelectorAll("#pview .node").length, cells: document.querySelectorAll("#pview .cell").length }));
    check(counts.nodes === 4 && counts.cells === 16, "the map shows 4 areas and 16 projects", JSON.stringify(counts));
    const shots = await page.$$eval("#pview .shot-pv", (els) => els.map((e) => getComputedStyle(e).backgroundImage));
    check(shots.length >= 3 && shots.every((b) => /url\(/.test(b)), "the project screenshots are shown", JSON.stringify(shots));
    await page.click("#pview .cell >> nth=0");
    await page.waitForSelector("#det", { timeout: 3000 }).catch(() => {});
    check((await page.locator("#det").count()) === 1, "a project opens its detail");
    await page.click('#vsw [data-v="index"]');
    await page.waitForTimeout(300);
    check((await page.locator("#pview .irow").count()) === 16, "the index lists the 16 projects");
    await page.click('#folds [data-pile="an"]');
    const academy = await page.$$eval("#clist a", (as) => as.map((a) => a.getAttribute("href")));
    check(academy.filter((h) => /^https:\/\/verify\.skilljar\.com\/c\/[a-z0-9]{12}$/.test(h)).length === 20, "the Anthropic Academy folder links its 20 verifications");
    check(academy.filter((h) => h.startsWith("academy/")).every((h) => resolves(h, PAGES[0][1])), "the highlighted courses open their PDF in academy/");
    await page.click('#folds [data-pile="fr"]');
    check((await page.locator('#clist a[href="flyrank/"]').count()) === 3, "the FlyRank folder leads to the internship page");
    const cv = await page.getAttribute(".hcta a[data-href-en]", "href");
    check(/cv-en\.pdf$/.test(cv) && resolves(cv, PAGES[0][1]), "the CV button opens the English CV in English", cv);
    check(errors.length === 0, "no JavaScript errors while browsing", errors.join(" | "));
    // The switch reloads the page, so wait for that navigation and not for the current load state.
    await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click(".hnav [data-lang-switch]")]);
    check((await page.evaluate(() => document.documentElement.lang)) === "es", "the language button switches the page to Spanish");
    // Chromium writes localStorage to disk in batches, and each file: page may run in its own process.
    await page.waitForTimeout(6000);
    await page.goto(PAGES[1][1]);
    check((await page.evaluate(() => document.documentElement.lang)) === "es", "the chosen language carries over to the other pages");
    await context.close();
  }

  console.log("FlyRank");
  {
    const { context, page, errors } = await open(browser, PAGES[1][1] + "#tr-backend", "en");
    const tabs = await page.$$eval("#tabs .tab", (ts) => ts.map((t) => t.getAttribute("aria-selected")));
    check(tabs.join() === "false,true,false", "#tr-backend opens the Backend track", tabs.join());
    check((await page.evaluate(() => T.map((t) => t.tasks.length).join())) === "6,6,15", "the tracks have 6, 6 and 15 assignments");
    await page.goto(PAGES[1][1] + "#fe-shader");
    await page.waitForTimeout(300);
    check(/Signature Hero/.test(await page.textContent("#fdet")), "#fe-shader opens that assignment");
    check((await page.locator("#cases .case").count()) === 3, "the three cases are drawn");
    check((await page.locator('#certs a[href^="https://internship.flyrank.ai/verify/"]').count()) === 3, "each track links its certificate");
    check(errors.length === 0, "no JavaScript errors", errors.join(" | "));
    await context.close();
  }

  console.log("Facultad");
  {
    const { context, page, errors } = await open(browser, PAGES[2][1], "en");
    check((await page.locator(".ucell").count()) === 36, "the 36 subjects of the plan are drawn");
    check((await page.locator(".ucell.gh").count()) === 8, "8 subjects have a project");
    await page.click(".ucell.gh >> nth=0");
    const links = await page.$$eval("#udet a", (as) => as.map((a) => a.href));
    check(links.length > 0 && links.every((h) => h.startsWith("https://github.com/wolkowyski/")), "a subject links its projects on GitHub", links.join(", "));
    check(errors.length === 0, "no JavaScript errors", errors.join(" | "));
    await context.close();
  }

  console.log("Laboratorio");
  {
    const { context, page, errors } = await open(browser, PAGES[3][1], "en");
    check((await page.locator(".lqroom").count()) === 5, "the map has its 5 rooms");
    check((await page.textContent("#lqTotal")).trim() === "110", "the rooms add up to 110 computers");
    await page.click(".lqroom >> nth=0");
    const plan = await page.evaluate(() => ({ boxes: document.querySelectorAll("#lqdet .lqpc").length, said: parseInt(document.querySelector("#lqdet .n").textContent, 10) }));
    check(plan.boxes > 0 && plan.boxes === plan.said, "a room shows one box per computer", JSON.stringify(plan));
    const html = fs.readFileSync(path.join(ROOT, "laboratorio/index.html"), "utf8") + fs.readFileSync(path.join(ROOT, "laboratorio/laboratorio.js"), "utf8");
    check(!/@|\b\d{7,8}\b|\+54/.test(html.replace(/https?:\/\/\S+/g, "")), "the lab page shows no email, ID or phone number");
    check(errors.length === 0, "no JavaScript errors", errors.join(" | "));
    await context.close();
  }

  console.log("Files");
  {
    const css = fs.readFileSync(path.join(ROOT, "styles.css"), "utf8");
    const urls = [...css.matchAll(/url\((?!["']?(?:data:|https?:|#))["']?([^)"']+)/g)].map((m) => m[1]);
    const lost = urls.filter((u) => !fs.existsSync(path.join(ROOT, u)));
    check(urls.length > 0 && lost.length === 0, "every image named in styles.css is in the repository", lost.join(", "));
  }

  console.log("Phone width, reduced motion");
  for (const [name, url] of PAGES) {
    const { context, page, errors } = await open(browser, url, "es", { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    check(over <= 0, `${name}: no sideways scroll at 375 px`, `${over}px wider`);
    check(errors.length === 0, `${name}: no JavaScript errors with reduced motion`, errors.join(" | "));
    await context.close();
  }

  await browser.close();
  console.log(`\n${checks - failures} of ${checks} checks passed`);
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
