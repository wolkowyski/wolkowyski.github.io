// Prints cv/en.html and cv/es.html to PDF with Chromium (Playwright) and checks them:
// each CV fits on one A4 page, the real font loaded, every link is https or mailto,
// and the public PDFs carry no phone number.
//   npm run cv            writes cv/braian-wolkowyski-cv-en.pdf and -es.pdf
//   npm run cv -- --check only checks, writes nothing (CI)
// CV_PHONE="+54 9 ..." also writes a private copy with the phone to cv/private/,
// which git ignores: the phone never goes into the repository.
const fs = require("fs");
const path = require("path");
const { pathToFileURL } = require("url");
const { chromium } = require("playwright");

const CHECK_ONLY = process.argv.includes("--check");
const PHONE = (process.env.CV_PHONE || "").trim();
const OUT = __dirname;
const PRIVATE = path.join(__dirname, "private");
// Eight or more digits in a row, allowing spaces, dots, dashes and brackets between them.
const PHONE_LIKE = /(?:\d[\s.()-]?){8,}/;

let failures = 0;
function check(ok, name, detail = "") {
  console.log(`  ${ok ? "ok  " : "FAIL"}  ${name}${!ok && detail ? ": " + detail : ""}`);
  if (!ok) failures++;
}

// Chromium writes one "/Type /Page" object per page.
const pageCount = (pdf) => (pdf.toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) || []).length;

async function render(browser, lang, phone) {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(__dirname, `${lang}.html`)).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const font = await page.evaluate(() => document.fonts.check('700 12px "Schibsted Grotesk"'));
  if (phone) {
    await page.evaluate((p) => {
      const li = document.querySelector("[data-phone]");
      li.textContent = p;
      li.hidden = false;
    }, phone);
  }
  await page.emulateMedia({ media: "print" });
  // Height of the content at the printed width, to say how far past one page it runs.
  await page.setViewportSize({ width: Math.round((184 * 96) / 25.4), height: 1000 });
  const mm = await page.evaluate(() => Math.round((document.body.scrollHeight * 25.4) / 96));
  const text = await page.evaluate(() => document.body.innerText);
  const links = await page.$$eval("a", (as) => as.map((a) => a.getAttribute("href")));
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  await page.close();
  return { font, text, links, pdf, mm };
}

(async () => {
  const browser = await chromium.launch(process.env.CHANNEL ? { channel: process.env.CHANNEL } : {});
  for (const lang of ["en", "es"]) {
    console.log(`${lang}.html`);
    const cv = await render(browser, lang);
    check(cv.font, "Schibsted Grotesk loaded (the PDF does not fall back to another font)");
    check(pageCount(cv.pdf) === 1, "fits on one A4 page", `${pageCount(cv.pdf)} pages, content about ${cv.mm} of 276 mm`);
    const bad = cv.links.filter((h) => !/^(https:\/\/|mailto:)/.test(h));
    check(bad.length === 0, `${cv.links.length} links are https or mailto`, bad.join(", "));
    check(!PHONE_LIKE.test(cv.text), "the public version shows no phone number", (cv.text.match(PHONE_LIKE) || [""])[0]);
    if (!CHECK_ONLY) {
      const file = path.join(OUT, `braian-wolkowyski-cv-${lang}.pdf`);
      fs.writeFileSync(file, cv.pdf);
      console.log(`  wrote ${path.relative(process.cwd(), file)}`);
    }
    if (PHONE && !CHECK_ONLY) {
      const priv = await render(browser, lang, PHONE);
      check(priv.text.includes(PHONE), "the private version shows the phone");
      check(pageCount(priv.pdf) === 1, "the private version also fits on one page", `${pageCount(priv.pdf)} pages`);
      fs.mkdirSync(PRIVATE, { recursive: true });
      const file = path.join(PRIVATE, `braian-wolkowyski-cv-${lang}-phone.pdf`);
      fs.writeFileSync(file, priv.pdf);
      console.log(`  wrote ${path.relative(process.cwd(), file)} (not tracked by git)`);
    }
  }
  await browser.close();
  console.log(failures ? `\n${failures} failures` : "\nAll checks passed");
  process.exit(failures ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
