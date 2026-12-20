<p align="center"><img src="favicon.svg" width="96" height="96" alt="BW, the monogram I use to sign my work"></p>

# wolkowyski.github.io

[![CI](https://github.com/wolkowyski/wolkowyski.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/wolkowyski/wolkowyski.github.io/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

My portfolio page: **[wolkowyski.github.io](https://wolkowyski.github.io/)**, in English and Spanish.

The home page opens with my name among four nodes, one per kind of work (systems, backend, university and frontend), drawn with WebGL; scrolling walks from node to node, with the projects of each. Then come the projects, laid out like the NUMA nodes that [Monitor NUMA](https://github.com/wolkowyski/numa-monitor) draws, with an index and a stack view beside the map; my education, how I work, the skills map, security and privacy, the FlyRank internship, the certificates, the computer lab and the contact section.

The bar of every page has the BW monogram and a pill with About, Projects and Contact; scrolling down, the pill also takes the language, the theme and the current section. Every page has a light and a dark theme.

Six more pages:

- [sobre-mi/](https://wolkowyski.github.io/sobre-mi/): who I am, my path year by year, the competitions I take part in and the certificates.
- [proyectos/](https://wolkowyski.github.io/proyectos/): the 16 projects as equal cards, filtered by area and origin and sorted by year or by area; each card opens the project with the screenshots of its README.
- [contacto/](https://wolkowyski.github.io/contacto/): my email with a button to copy it, the channels (GitHub, LinkedIn and the CV in both languages) drawn as a network from my initials, and my local time.
- [flyrank/](https://wolkowyski.github.io/flyrank/): everything I handed in during the FlyRank AI internship, one track at a time (AI Fluency, Backend AI Engineering and Front-end AI Engineering), with each assignment by week, three cases and the certificates.
- [facultad/](https://wolkowyski.github.io/facultad/): the 36 subjects of the Ingeniería en Sistemas plan at UTN FRRe, by year or by area, and the projects I made in each.
- [laboratorio/](https://wolkowyski.github.io/laboratorio/): the UTN FRRe computer lab where I work, with a map of its rooms, the computers in each and what the job is.

![The projects section as a map of four areas (backend and data, systems and hardware, frontend, university), with one block per project and real screenshots of the biggest ones](docs/projects.png)

## How it is built

[Astro](https://astro.build) builds the site into static HTML; GitHub Pages publishes only the build. The pages, their styles and their scripts are the ones of the hand-written site, moved into one layout.

```mermaid
flowchart LR
    P["src/pages/[...lang]/*.astro<br/>each page written once, in Spanish"] --> B["astro build"]
    S["src/scripts/*.js<br/>ES modules that draw each page"] --> B
    J["src/data/*.json<br/>projects, internship, subjects, labs, certificates"] -->|"checked against schema.ts"| B
    D["src/i18n/en.json<br/>English version of every Spanish text"] --> M["src/middleware.ts<br/>translates the /en/ copy, resolves links"]
    B --> M --> H(["dist/: every page at / and at /en/"])
    T["test/site.test.js<br/>Chromium with Playwright"] -.->|"checks"| H
```

| Path                     | What it has                                                                                                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/layouts/Base.astro` | The one layout: metadata, `hreflang` and canonical, theme, fonts, styles and the skip link                                                                                  |
| `src/components/`        | The pieces every page shares: the top bar with the monogram, the pill and the footers                                                                                       |
| `src/pages/[...lang]/`   | The seven pages; each file builds its Spanish page and its English copy under `/en/`                                                                                        |
| `src/pages/404.astro`    | The page for an address that does not exist, in both languages from one file                                                                                                |
| `src/scripts/`           | What each page draws, as ES modules: the hero and its tour, the projects map, the certificate folders, the internship, the university plan, the lab, the pill and the theme |
| `src/data/`              | The projects, the internship, the subjects, the lab rooms and the certificates as JSON, and `schema.ts`, their shape; a wrong field or a broken reference stops the build   |
| `src/lib/`               | What runs when the site is built: the data each page carries for its scripts, in its language, the screenshots in several widths and the "Updated" date                     |
| `src/i18n/`              | `en.json` (the English of every Spanish text, keyed by the Spanish text) and the build-time translation                                                                     |
| `src/styles/`            | Palette, type and layout, and the two typefaces, served from the site itself                                                                                                |
| `src/assets/img/`        | The project screenshots; the build resizes them and pages get them with `srcset`, so a phone downloads a small copy                                                         |
| `public/`                | The images for sharing links, the Anthropic Academy certificates and the CV PDFs, published as they are                                                                     |
| `cv/`                    | The CV in English and Spanish, and the script that prints it to PDF                                                                                                         |

```bash
npm ci
npm run dev       # http://localhost:4321
npm run build     # writes dist/
npm run check     # types (astro check)
npm run lint      # ESLint, Stylelint and Prettier
```

## Languages

Spanish lives at `/` and English at `/en/`; each page points to its other-language copy with `hreflang`. Every page is written once, in Spanish, and its English copy is translated when the site is built:

- a text in the markup is marked with `data-t` (its text), `data-th` (its whole inner HTML, for text with links or bold) or `data-ta="aria-label,alt"` (attributes);
- a text that a script draws goes through `t()`, or `tf()` when it has a `{name}` placeholder (`src/scripts/i18n.js`). English pages download the dictionary; Spanish pages do not;
- the texts in `src/data` are translated when the page is built (`src/lib/page-data.ts`), so the scripts get them in the page's language;
- the build fails if a marked text has no English version, and the tests fail if a script draws one.

To change a text, change it in Spanish where it is written and change its key and English version in `src/i18n/en.json`. Links are written as site paths (`/flyrank/`, `/img/og-flyrank.png`): the build points them to the page in the same language and adds the base path.

On a first visit, a browser whose language is not Spanish goes to the English copy; the language button remembers the choice.

## FlyRank internship

The internship lives in `src/data/flyrank.json`: its tracks and its cases. Each track lists its tasks in week order; a task has its id, its week, the title from the portal, its text in Spanish, its links and, for the track's final project, `"final": true`. Adding an assignment is adding one entry there: the block, the row and the counts come from it. Each assignment has its own address, such as [flyrank/#fe-shader](https://wolkowyski.github.io/flyrank/#fe-shader), and each track another, such as `flyrank/#tr-backend`, so the home page links straight to them.

## Anthropic Academy

The [certificates section](https://wolkowyski.github.io/#certificados) keeps them in folders: FlyRank, Anthropic Academy, AWS, Informatorio and Junior Achievement. The Anthropic Academy folder has the 20 courses I completed in July 2026; the four closest to backend work show their thumbnail and open the original PDF, and every course links to its verification page on Skilljar.

## CV

The CV is two HTML pages, [`cv/en.html`](cv/en.html) and [`cv/es.html`](cv/es.html), printed to PDF with Chromium. The page links to the PDF in the language it is showing.

```bash
npm run cv
```

writes `public/cv/braian-wolkowyski-cv-en.pdf` and `public/cv/braian-wolkowyski-cv-es.pdf`, served at `/cv/`, after checking that each one fits on two A4 pages, is set in its real font (Computer Modern, from the `computer-modern` package) and shows no phone number. The published CV has no phone on purpose; `CV_PHONE="..." npm run cv` also writes a copy with the phone to `cv/private/`, which git ignores.

## Tests

[`test/site.test.js`](test/site.test.js) serves the build (`dist/`), opens the seven pages in Chromium and checks that:

- in English and in Spanish, every view of every page (each project, each assignment, each subject, each room) has its text in that language, with no Spanish text left without its English version;
- every link to the site leads to a page or a file, links to other pages stay in the page's language, canonical and `hreflang` point to both copies, and no id is used twice;
- a first visit with a browser in English lands on `/en/`, and the language button opens the same page in the other language and remembers it;
- an address that does not exist shows the 404 page, in English under `/en/`;
- the home page draws its 4 areas and 16 projects, opens a project, lists them in the index, and links the certificates and the CV in the page's language; `#academy`, the link in the CV and the GitHub profile, opens the Anthropic Academy folder;
- the projects page shows 16 cards of the same height, its filters hide and combine, sorting by area adds one heading per area, and a card opens its screenshots;
- the language button switches the page, and the choice carries over to the other pages;
- `flyrank/#tr-backend` and `flyrank/#fe-shader` open that track and that assignment;
- the university page draws the 36 subjects and links the projects of each on GitHub, and the lab page draws its rooms with one box per computer and shows no email, ID or phone number;
- nothing scrolls sideways at 375 px, with motion reduced;
- the pages follow the system's dark mode and the theme button switches it;
- [axe](https://github.com/dequelabs/axe-core) finds no serious WCAG 2.2 AA problem, in light and in dark;
- there are no JavaScript errors.

```bash
npm ci
npx playwright install chromium
npm run build
npm test
```

(`CHANNEL=chrome npm test` uses an installed Google Chrome instead of downloading Chromium.)

GitHub Actions runs on every push and pull request: types, lint and format, the build and these tests, [Lighthouse](https://github.com/GoogleChrome/lighthouse-ci) on the built pages (accessibility at 95 or more, best practices and SEO at 90 or more), the CV, and every external link with [lychee](https://github.com/lycheeverse/lychee), also every Monday. [`deploy.yml`](.github/workflows/deploy.yml) builds the site and publishes only `dist/` to GitHub Pages; the address and the base path come from Pages, so the same code serves a user site and a project site.

## Limits

- **Without JavaScript the pages show only their structure:** the projects, the internship, the subjects and the lab rooms are drawn by the scripts.
- **Two sites are not link-checked in CI:** LinkedIn answers every automated client with an error, and the Informatorio campus (two certificate links) does not answer GitHub's servers, although it does from Argentina. Those links are checked by hand.
- **The numbers in the project texts (tests, exercises, requirements) are written by hand.** They match each repository's README as of December 2026; nothing updates them automatically.

## License

The code is [MIT](LICENSE). The text describes my own projects.
