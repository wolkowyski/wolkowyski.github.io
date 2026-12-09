// Opens index.html and flyrank/index.html in a real browser (Chromium, through Playwright)
// and checks that they render every part of data.js in both languages, without JavaScript errors.
//   npm ci && npx playwright install chromium && npm test
// PAGE points to another copy of the page (for example the published site).
const fs = require("fs");
const path = require("path");
const { pathToFileURL, fileURLToPath } = require("url");
const { chromium } = require("playwright");

const ROOT = path.join(__dirname, "..");
const PAGE_URL = process.env.PAGE || pathToFileURL(path.join(ROOT, "index.html")).href;
const FLYRANK_URL = new URL("flyrank/index.html", PAGE_URL).href;
const PAGES = [[PAGE_URL, "home"], [FLYRANK_URL, "flyrank/"]];
// A relative link of the home page must point to a file of the repository (checked on local copies).
function resolves(href) {
  const url = new URL(href, PAGE_URL);
  url.hash = "";
  return url.protocol !== "file:" || fs.existsSync(fileURLToPath(url) + (url.pathname.endsWith("/") ? "index.html" : ""));
}
let failures = 0, checks = 0;
function check(ok, name, detail = "") {
  checks++;
  if (ok) console.log("  ok    " + name);
  else { failures++; console.log(`  FAIL  ${name}${detail ? ": " + detail : ""}`); }
}

// Opens the page in a new context and collects JavaScript errors.
async function open(browser, options = {}, initScript, realFonts = false, url = PAGE_URL) {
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
  await page.goto(url);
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
      nodes: s.nodes.map((n) => ({ id: n.id, projects: n.projects.map((p) => ({ id: p.id, title: p.title, role: p.role, links: p.links.map((l) => l.url) })) })),
      years: s.years.reduce((sum, y) => sum + y.items.length, 0),
      tools: s.tools.length,
      education: s.education.length,
      experience: s.experience.length,
      tracks: s.flyrank.tracks.map((t) => t.id),
      missingExperience: s.experience.flatMap((job, i) =>
        ["role", "org", "place", "when", "text"].flatMap((k) => ["en", "es"].filter((l) => !(typeof job[k] === "string" ? job[k] : job[k] && job[k][l])).map((l) => `experience[${i}].${k}.${l}`))),
      // Team projects must say which part was mine.
      teamWithoutRole: s.nodes.flatMap((n) => n.projects.filter((p) => /team/.test(p.kind.en) && !(p.role && p.role.en && p.role.es)).map((p) => p.id)),
      uiKeys: { en: Object.keys(s.ui.en).sort(), es: Object.keys(s.ui.es).sort() },
      i18nKeys: [...document.querySelectorAll("[data-i18n]")].map((e) => e.dataset.i18n),
      missing: s.nodes.flatMap((n) => n.projects.flatMap((p) =>
        ["kind", "text"].flatMap((k) => ["en", "es"].filter((l) => !p[k] || !p[k][l]).map((l) => `${p.id}.${k}.${l}`))
          .concat(typeof p.title === "string" || (p.title.en && p.title.es) ? [] : [`${p.id}.title`])
          .concat(!p.role || (p.role.en && p.role.es) ? [] : [`${p.id}.role`])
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

  check((await page.textContent("#name")).replace(/\s+/g, " ").trim() === "Braian Wolkowyski",
    "the name in the heading keeps the space between first name and surname", JSON.stringify(await page.textContent("#name")));
  check(site.nodes[0].id === "backend" && await page.getAttribute(".node >> nth=0", "class") === "node node--backend",
    "the backend node comes first, matching the backend developer headline");
  const firstProject = site.nodes[0].projects[0];
  check(await page.getAttribute(`.block[data-id="${firstProject.id}"]`, "aria-pressed") === "true"
    && await page.textContent("#detail h3") === (typeof firstProject.title === "string" ? firstProject.title : firstProject.title.en),
    `the page opens with a backend project selected (${firstProject.id})`);

  check(site.experience > 0 && await page.locator("#jobs > li").count() === site.experience, `${site.experience} experience entries`);
  check(site.missingExperience.length === 0, "every experience entry has its role, organization, place, dates and text in both languages", site.missingExperience.join(", "));
  check(await page.evaluate(() => Boolean(document.querySelector(".experience").compareDocumentPosition(document.querySelector(".topology")) & Node.DOCUMENT_POSITION_FOLLOWING)),
    "the experience section comes before the projects");
  const jobLinks = await page.$$eval("#jobs a", (as) => as.map((a) => a.getAttribute("href")));
  check(jobLinks.every((u) => u.startsWith("https://") || resolves(u)), "every experience link is https or a page of this site", jobLinks.join(", "));
  check(jobLinks.includes("flyrank/"), "the FlyRank experience entry links to the internship page");

  const tracks = site.tracks;
  const trackLinks = await page.$$eval("#track-rows a", (as) => as.map((a) => a.getAttribute("href")));
  check(trackLinks.join() === tracks.map((id) => `flyrank/#${id}`).join() && trackLinks.every(resolves),
    `the internship section has one row per track (${tracks.length}), each linking to its part of flyrank/`, trackLinks.join(", "));
  check(await page.getAttribute(".internship-more a", "href") === "flyrank/", "the internship section links to the internship page");
  const summary = await page.textContent("#flyrank-summary");
  check(/\b17 assignments and 3 capstones\b/.test(summary), "the internship summary counts assignments and capstones from data.js", summary);

  check(site.teamWithoutRole.length === 0, "every team project says which part was mine, in both languages", site.teamWithoutRole.join(", "));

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
    || !["webp", "pdf"].every((ext) => fs.existsSync(path.join(ROOT, "academy", `${c.id}.${ext}`))));
  check(badAcademy.length === 0, "every Anthropic Academy course has its Skilljar verification link, its date, and its thumbnail and PDF in academy/",
    badAcademy.map((c) => c.id).join(", "));
  const cards = await page.$$eval("#academy .cert", (lis) => lis.map((li) => ({
    id: li.dataset.id,
    alt: li.querySelector("img").getAttribute("alt"),
    links: [...li.querySelectorAll("a")].map((a) => a.getAttribute("href")),
    inside: Boolean(li.closest("details")),
  })));
  const byId = Object.fromEntries(academy.map((c) => [c.id, c]));
  check(cards.length === academy.length && new Set(cards.map((c) => c.id)).size === academy.length
    && cards.every((c) => byId[c.id] && c.alt.includes(byId[c.id].title) && c.links.join() === `${byId[c.id].url},academy/${c.id}.pdf`),
    `${academy.length} certificate cards, each shown once, with its thumbnail, verification link and PDF`);
  // The courses closest to backend work are in view; the rest wait in a closed <details>.
  const featured = academy.filter((c) => c.featured).map((c) => c.id);
  check(featured.length === 4 && cards.filter((c) => !c.inside).map((c) => c.id).join() === featured.join(),
    "the 4 highlighted courses are shown first, outside the list of the rest", featured.join(", "));
  check(await page.locator("#academy details").count() === 1 && !(await page.getAttribute("#academy details", "open") !== null)
    && cards.filter((c) => c.inside).length === academy.length - featured.length,
    `the other ${academy.length - featured.length} courses are in a closed <details>`);
  check(!(await page.isVisible(`#academy details .cert >> nth=0`)), "the rest of the courses are hidden until the list is opened");
  await page.click("#academy summary");
  check(await page.isVisible(`#academy details .cert >> nth=0`), "opening the list shows the rest of the courses");
  await page.click("#academy summary");
  check(await page.textContent("#academy time") === "Jul 28, 2026", "certificate dates keep their day in every time zone");
  const ogImage = await page.getAttribute('meta[property="og:image"]', "content");
  check(ogImage === "https://wolkowyski.github.io/og.png" && fs.existsSync(path.join(ROOT, "og.png")), "og:image points to og.png, which is in the repository");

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
  let wrongRole = [];
  for (const project of site.nodes.flatMap((n) => n.projects)) {
    await page.click(`.block[data-id="${project.id}"]`);
    const shown = await page.locator("#detail .detail-role").count() === 1
      ? await page.textContent("#detail .detail-role") : null;
    if (project.role ? shown !== `My part: ${project.role.en}` : shown !== null) wrongRole.push(project.id);
  }
  check(wrongRole.length === 0, "a project with a role shows it under \"My part\", and only those do", wrongRole.join(", "));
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
  check(await page.textContent("#exp-title") === "Experiencia" && /actualidad/.test(await page.textContent("#jobs")),
    "the experience section is translated");
  const withRole = site.nodes.flatMap((n) => n.projects).find((p) => p.role);
  await page.click(`.block[data-id="${withRole.id}"]`);
  check(await page.textContent("#detail .detail-role") === `Mi parte: ${withRole.role.es}`, "the role is shown in Spanish under \"Mi parte\"");
  check(/cursos/.test(await page.textContent("#academy summary")), "the list of the other courses is translated");
  check(/curso/.test(await page.textContent(".cert-group-count")) && (await page.textContent("#academy time")).includes("jul"),
    "the certificate groups and dates are translated");
  check(cvEn.endsWith("-en.pdf") && cvLinks.es.endsWith("-es.pdf") && [cvEn, cvLinks.es].every((f) => fs.existsSync(path.join(ROOT, f))),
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

  console.log("Internship page");
  const fr = await open(browser, {}, null, false, FLYRANK_URL);
  const data = await fr.page.evaluate(() => {
    const s = window.SITE;
    return {
      tracks: s.flyrank.tracks,
      status: { en: s.ui.en.status, es: s.ui.es.status },
      uiKeys: Object.keys(s.ui.en),
      i18nKeys: [...document.querySelectorAll("[data-i18n]")].map((e) => e.dataset.i18n),
    };
  });
  const tasks = data.tracks.flatMap((t) => t.tasks);
  const taskIds = tasks.map((t) => t.id);
  check(new Set(taskIds).size === taskIds.length && !taskIds.some((id) => data.tracks.some((t) => t.id === id)), "assignment and track ids are unique");
  const badTasks = tasks.filter((t) => !(t.title && t.text && t.text.en && t.text.es && data.status.en[t.status]
    && (Number.isInteger(t.week) || /^\d{4}-\d\d-\d\d$/.test(t.date))
    && (t.links || []).every((l) => l.en && l.es && l.url.startsWith("https://"))));
  check(badTasks.length === 0, "every assignment has a title, its text in both languages, a known status, a week or a date, and https links",
    badTasks.map((t) => t.id).join(", "));
  check(data.tracks.every((t) => t.tasks.filter((x) => x.capstone).length <= 1 && (!t.sharedCapstone || taskIds.includes(t.sharedCapstone))),
    "each track has at most one capstone of its own, and a shared capstone points to an assignment that exists");
  check(data.i18nKeys.every((k) => data.uiKeys.includes(k)), "every data-i18n in flyrank/index.html has a text", data.i18nKeys.filter((k) => !data.uiKeys.includes(k)).join(", "));
  check(await fr.page.getAttribute("html", "lang") === "en" && (await fr.page.title()).startsWith("FlyRank internship"), "the internship page opens in English, with its own title");
  check(await fr.page.locator("#track-nodes .node").count() === data.tracks.length && await fr.page.locator("#track-list > section.track").count() === data.tracks.length,
    `${data.tracks.length} tracks, each with its node and its section`);
  const blocks = await fr.page.$$eval("#track-nodes a.block", (as) => as.map((a) => ({ href: a.getAttribute("href"), target: Boolean(document.getElementById(a.getAttribute("href").slice(1))) })));
  check(blocks.length === tasks.length && blocks.map((b) => b.href).join() === taskIds.map((id) => `#${id}`).join() && blocks.every((b) => b.target),
    `${tasks.length} blocks, each a link to its assignment on the page`);
  check(await fr.page.locator("#track-nodes .block--capstone").count() === tasks.filter((t) => t.capstone).length, "the capstones are the filled blocks");
  const rows = await fr.page.$$eval(".task", (lis) => lis.map((li) => ({
    id: li.id,
    status: li.querySelector(".task-status").textContent,
    links: [...li.querySelectorAll(".job-links a")].map((a) => a.getAttribute("href")),
  })));
  check(rows.length === tasks.length && rows.every((r, i) => r.id === taskIds[i] && r.status === data.status.en[tasks[i].status] && r.links.join() === (tasks[i].links || []).map((l) => l.url).join()),
    "every assignment is listed once, in order, with its status and links");
  for (const track of data.tracks.filter((t) => t.sharedCapstone)) {
    const shared = await fr.page.$$eval(`#${track.id} .track-shared a`, (as) => as.map((a) => a.getAttribute("href")));
    check(shared.join() === `#${track.sharedCapstone}` && await fr.page.locator(`[id="${track.sharedCapstone}"]`).count() === 1
      && /also counts it as the/.test(await fr.page.textContent(`[id="${track.sharedCapstone}"]`)),
      `${track.name} points to its shared capstone, which is described once, in its own track`);
  }
  const certShown = await fr.page.$$eval(".track-status a", (as) => as.map((a) => a.getAttribute("href")));
  check(certShown.join() === data.tracks.filter((t) => t.certificate).map((t) => t.certificate).join(), "tracks with a certificate link to its verification page");
  check(await fr.page.getAttribute(".top-home", "href") === "../", "the name at the top goes back to the home page");
  const frLinks = await fr.page.$$eval("main a", (as) => as.map((a) => a.getAttribute("href")));
  check(frLinks.every((h) => h.startsWith("https://") || (h.startsWith("#") && taskIds.includes(h.slice(1)))), "every link on the internship page is https or an assignment on the page",
    frLinks.filter((h) => !h.startsWith("https://") && !h.startsWith("#")).join(", "));
  // The node colors are text on the paper (labels, titles, links) and the background of white text (capstones, "Approved").
  const contrast = await fr.page.evaluate(() => {
    const css = getComputedStyle(document.documentElement);
    const lum = (hex) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.trim().slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    return ["fluency", "backend", "frontend"].flatMap((node) => ["--paper", "--paper-deep", "#ffffff"].map((bg) => ({
      pair: `${node} on ${bg}`,
      ratio: ratio(css.getPropertyValue(`--${node}`), bg.startsWith("#") ? bg : css.getPropertyValue(bg)),
    })));
  });
  check(contrast.every((c) => c.ratio >= 4.5), "the track colors reach 4.5:1 (WCAG AA) on the paper and under white text",
    contrast.map((c) => `${c.pair} ${c.ratio.toFixed(2)}`).join(", "));
  await fr.page.click('button[data-lang="es"]');
  check(await fr.page.getAttribute("html", "lang") === "es" && (await fr.page.textContent("#fr-title")) === "Pasantía en FlyRank AI"
    && (await fr.page.title()).startsWith("Pasantía"), "the internship page switches to Spanish");
  check((await fr.page.$$eval(".task-status", (els) => els.map((e) => e.textContent))).every((t) => Object.values(data.status.es).includes(t))
    && /Semana 1/.test(await fr.page.textContent("#track-nodes")), "statuses and weeks are translated");
  await fr.page.goto(PAGE_URL);
  check(await fr.page.getAttribute("html", "lang") === "es", "the language chosen on the internship page carries over to the home page");
  await fr.context.close();
  check(fr.errors.length === 0, "no JavaScript errors on the internship page", fr.errors.join(" | "));

  console.log("Widths");
  // 320 px is the WCAG reflow width (1.4.10): a 1280 px screen at 400% zoom.
  // One context per page, resized: the fonts load once.
  for (const [url, label] of PAGES) {
    const wide = await open(browser, {}, null, true, url);
    for (const width of [1600, 1280, 1024, 800, 320]) {
      await wide.page.setViewportSize({ width, height: 900 });
      const extra = await wide.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      check(extra <= 0, `no sideways scroll at ${width} px (${label})`, `${extra}px wider`);
    }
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
  // No project or assignment name may stick out of its block, from the narrowest phone to a laptop.
  for (const [width, url, label] of [320, 360, 375, 414, 1024, 1280].flatMap((w) => PAGES.map((p) => [w, ...p]))) {
    // Reduced motion skips the allocation animation, so the blocks are measured at their final size at once.
    const narrow = await open(browser, { viewport: { width, height: 800 }, reducedMotion: "reduce" }, null, true, url);
    for (const lang of ["en", "es"]) {
      await narrow.page.click(`button[data-lang="${lang}"]`);
      const sticking = await narrow.page.evaluate(() => [...document.querySelectorAll(".block")].filter((el) => {
        const box = el.getBoundingClientRect(); const right = box.right - parseFloat(getComputedStyle(el).paddingRight);
        const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
          const range = document.createRange(); range.selectNodeContents(walker.currentNode);
          if ([...range.getClientRects()].some((r) => r.right > right + 0.5)) return true;
        }
        return false;
      }).map((el) => el.textContent.trim()));
      check(sticking.length === 0, `names fit their blocks at ${width} px (${lang}, ${label})`, sticking.join(", "));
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
