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

Plain HTML, CSS and JavaScript, with no framework and no build step. GitHub Pages serves the `main` branch as it is.

```mermaid
flowchart LR
    H["index.html, sobre-mi/, proyectos/, contacto/,<br/>flyrank/, facultad/, laboratorio/<br/>each page written in Spanish"] --> J["home.js, pages.js, flyrank.js,<br/>facultad.js, laboratorio.js<br/>render each page"]
    S["site.js<br/>shared helpers and drawings"] --> J
    E["en.js<br/>English version of every Spanish text"] --> I["i18n.js<br/>picks the language and translates"]
    I --> J
    J --> P(["the seven pages"])
    T["test/site.test.js<br/>Chromium with Playwright"] -.->|"checks"| P
```

| File | What it has |
|---|---|
| `index.html` | The home page and the tags for link previews (`og.png`) |
| `home.js` | Renders the home page: the walk through the nodes, the projects map and index, the internship summary, the certificate folders and the lab |
| `sobre-mi/`, `proyectos/`, `contacto/` | The About, Projects and Contact pages |
| `pages.js`, `pages.css` | What those three pages draw: the project cards, their filters and viewer, and the contact network |
| `flyrank/index.html`, `flyrank/flyrank.js` | The internship page: the tracks, their assignments, the cases and the certificates |
| `facultad/index.html`, `facultad/facultad.js` | The university page: the plan of studies by year or by area, and the projects of each subject |
| `laboratorio/index.html`, `laboratorio/laboratorio.js` | The computer lab page: the map of the rooms and the plan of each one |
| `site.js` | What every page shares: the bar with the monogram and the pill, the theme, the topographic background, the small drawings, the "Updated on" date and helpers |
| `i18n.js` | Picks the language (the saved choice, else the browser's) and translates the page |
| `en.js` | The English version of every Spanish text, keyed by the Spanish text |
| `styles.css` | Styles for every page: palette, type and layout |
| `404.html` | The page for an address that does not exist |
| `img/` | Images of the pages |
| `cv/` | The CV in English and Spanish: `en.html` and `es.html`, and the PDFs printed from them |
| `academy/` | The 20 Anthropic Academy certificates: a thumbnail (`.webp`) and the original PDF of each |

To run it locally, open `index.html`, or serve the folder:

```bash
python -m http.server 8000
```

and open <http://localhost:8000>.

## Languages

Every page is written in Spanish, in the HTML and in the scripts. `en.js` maps each Spanish text to its English version, and `i18n.js` uses the saved choice, else Spanish when the browser's first language is Spanish, else English. The button in each page's menu switches the language and remembers it for the other pages.

- A text written in the HTML is marked with `data-t` (its text), `data-th` (its whole inner HTML, for text with links or bold) or `data-ta="aria-label,alt"` (attributes).
- A text that a script renders goes through `t()`, or `tf()` when it has a `{name}` placeholder.
- A Spanish text with no English version stays in Spanish and is listed in `I18N.missing`. The tests open every view in English and fail if that list is not empty.

To change a text, change it in Spanish where it is written and change its key and English version in `en.js`. To add one, write it in Spanish, mark it, and add its English version to `en.js`.

## FlyRank internship

The internship lives in `flyrank/flyrank.js` (`T`). Each track lists its tasks in week order; a task is a row with its id, its week, the title from the portal, its text in Spanish, its links and, when it is not approved, its status. Adding an assignment is adding one entry there: the block, the row and the counts come from it. Each assignment has its own address, such as [flyrank/#fe-shader](https://wolkowyski.github.io/flyrank/#fe-shader), and each track another, such as `flyrank/#tr-backend`, so the home page links straight to them.

## Anthropic Academy

The [certificates section](https://wolkowyski.github.io/#certificados) keeps them in folders: FlyRank, Anthropic Academy, AWS, Informatorio and Junior Achievement. The Anthropic Academy folder has the 20 courses I completed in July 2026; the four closest to backend work show their thumbnail and open the original PDF, and every course links to its verification page on Skilljar.

## CV

The CV is two HTML pages, [`cv/en.html`](cv/en.html) and [`cv/es.html`](cv/es.html), printed to PDF with Chromium. The page links to the PDF in the language it is showing.

```bash
npm run cv
```

writes `cv/braian-wolkowyski-cv-en.pdf` and `cv/braian-wolkowyski-cv-es.pdf`, after checking that each one fits on two A4 pages, is set in its real font (Computer Modern, from the `computer-modern` package) and shows no phone number. The published CV has no phone on purpose; `CV_PHONE="..." npm run cv` also writes a copy with the phone to `cv/private/`, which git ignores.

## Tests

[`test/site.test.js`](test/site.test.js) opens the seven pages in Chromium and checks that:

- in English and in Spanish, every view of every page (each project, each assignment, each subject, each room) has its text in that language, with no Spanish text left without its English version;
- every relative link points to a file of the repository, and no id is used twice;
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
npm test
```

(`CHANNEL=chrome npm test` uses an installed Google Chrome instead of downloading Chromium.)

GitHub Actions runs them on every push and pull request, and also checks every link of every page (repositories, releases, certificate verification pages) with [lychee](https://github.com/lycheeverse/lychee), on every push and every Monday.

## Limits

- **Without JavaScript the pages show only their structure:** the projects, the internship, the subjects and the lab rooms are drawn by the scripts.
- **Two sites are not link-checked in CI:** LinkedIn answers every automated client with an error, and the Informatorio campus (two certificate links) does not answer GitHub's servers, although it does from Argentina. Those links are checked by hand.
- **The numbers in the project texts (tests, exercises, requirements) are written by hand.** They match each repository's README as of December 2026; nothing updates them automatically.
- **Fonts come from Google Fonts.** Without them the pages fall back to the system font.

## License

The code is [MIT](LICENSE). The text describes my own projects.
