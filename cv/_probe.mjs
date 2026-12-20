import { chromium } from "playwright";
import { pathToFileURL, fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [css, out] = process.argv.slice(2);
const pages = (pdf) => (pdf.toString("latin1").match(/\/Type\s*\/Page(?![s\w])/g) || []).length;
const browser = await chromium.launch();
for (const lang of ["en", "es"]) {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(HERE, `${lang}.html`)).href, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: css });
  await page.emulateMedia({ media: "print" });
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  fs.writeFileSync(`${out}-${lang}.pdf`, pdf);
  console.log(lang, "pages", pages(pdf));
  await page.close();
}
await browser.close();
