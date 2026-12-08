# wolkowyski.github.io

[![CI](https://github.com/wolkowyski/wolkowyski.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/wolkowyski/wolkowyski.github.io/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

My portfolio page: **[wolkowyski.github.io](https://wolkowyski.github.io/)**, in English and Spanish.

It opens with my work experience (the FlyRank internship, the UTN FRRe computer lab and the family business), and then the projects, laid out like the NUMA nodes that [Monitor NUMA](https://github.com/wolkowyski/numa-monitor) draws: one node per kind of work, one block per project. Backend and data comes first, and the page opens with a backend project selected. Pick a block to see what it does; team projects also say which part was mine.

A second page, [wolkowyski.github.io/flyrank](https://wolkowyski.github.io/flyrank/), has everything I handed in during the FlyRank AI internship: one node per track (AI Fluency, Backend AI Engineering and Front-end AI Engineering), one block per assignment, and below each track its assignments by week, with the status the portal shows, the links and the capstone.

![The projects section: three nodes (backend and data, systems and hardware, university) with one block per project, and the detail of the selected one](docs/projects.png)

## How it is built

Plain HTML, CSS and JavaScript, with no framework and no build step. GitHub Pages serves the `main` branch as it is.

```mermaid
flowchart LR
    D["data.js<br/>all the text, in English and Spanish"] --> A["app.js<br/>renders experience, nodes,<br/>detail, years and certificates"]
    I["index.html and flyrank/index.html<br/>page structure"] --> A
    A --> P(["the two pages"])
    L{"language"} -->|"saved choice,<br/>else the browser's"| A
    T["test/site.test.js<br/>Chromium with Playwright"] -.->|"checks"| P
```

| File | What it has |
|---|---|
| `index.html` | Page structure and the tags for link previews (`og.png`) |
| `flyrank/index.html` | The internship page, with the same `data.js`, `app.js` and `styles.css` |
| `data.js` | All the content, in English and Spanish |
| `app.js` | Renders both pages: the experience, the projects, the project selector, the internship and the language switch |
| `styles.css` | Styles: palette, type and layout |
| `cv/` | The CV in English and Spanish: `en.html` and `es.html`, and the PDFs printed from them |
| `academy/` | The 20 Anthropic Academy certificates: a thumbnail (`.webp`) and the original PDF of each |

To change a project or add one, edit `data.js`. To run it locally, open `index.html`, or serve the folder:

```bash
python -m http.server 8000
```

and open <http://localhost:8000>.

## FlyRank internship

The internship lives in `data.js` under `flyrank.tracks`. Each track lists its tasks in week order; a task has an `id`, a `week` (or a `date`), the `title` from the portal, a one-line `text` in both languages, a `status` (`approved`, `submitted` or `review`) and optional `links`. Adding an assignment is adding one entry there: the block, the row and the counts on both pages come from it. A capstone has `capstone: true`, and a track whose certificate counts another track's capstone names it in `sharedCapstone`, so it is described once.

## Anthropic Academy

The [Anthropic Academy section](https://wolkowyski.github.io/#academy) shows the 20 courses I completed in July 2026. The four closest to backend work (marked `featured` in `data.js`) are always in view; the other 16 sit in a closed list, grouped as building on the Claude platform, Claude Code and agents, and AI Fluency. Each card has the certificate's thumbnail, its date, the link to its verification page on Skilljar and the original PDF. The list lives in `data.js` (`academy`), and the tests check that every course has a Skilljar link and both files in `academy/`, and that each one is shown exactly once.

## CV

The CV is two HTML pages, [`cv/en.html`](cv/en.html) and [`cv/es.html`](cv/es.html), printed to PDF with Chromium. The page links to the PDF in the language it is showing.

```bash
npm run cv
```

writes `cv/braian-wolkowyski-cv-en.pdf` and `cv/braian-wolkowyski-cv-es.pdf`, after checking that each one fits on one A4 page, uses the real font and shows no phone number. The published CV has no phone on purpose; `CV_PHONE="..." npm run cv` also writes a copy with the phone to `cv/private/`, which git ignores.

## Tests

[`test/site.test.js`](test/site.test.js) opens the page in Chromium and checks, among other things, that:

- every job, project, year, tool and certificate in `data.js` is drawn, with its text in both languages;
- the experience comes before the projects, the backend node comes first and the page opens with a backend project selected;
- every team project says which part was mine;
- four Anthropic Academy courses are in view and the other 16 open from a closed list;
- clicking each block shows that project and its links;
- the language follows the browser, can be switched and is remembered;
- the page still works when the browser blocks `localStorage`;
- nothing scrolls sideways from 320 px (the WCAG reflow width) to 1600 px, nor with text at 200%, and every project name fits its block on phones;
- there are no JavaScript errors.

```bash
npm ci
npx playwright install chromium
npm test
```

(`CHANNEL=chrome npm test` uses an installed Google Chrome instead of downloading Chromium.)

GitHub Actions runs them on every push and pull request, and also checks every link of the page (repositories, releases, certificate verification pages) with [lychee](https://github.com/lycheeverse/lychee), on every push and every Monday.

## Limits

- **Without JavaScript the page is almost empty:** only the intro, the section titles and a link to my GitHub repositories. All the content lives in `data.js`.
- **Two sites are not link-checked in CI:** LinkedIn answers every automated client with an error, and the Informatorio campus (two certificate links) does not answer GitHub's servers, although it does from Argentina. Those links are checked by hand.
- **The numbers in the project texts (tests, exercises, requirements) are written by hand.** They match each repository's README as of December 2026; nothing updates them automatically.
- **Fonts come from Google Fonts.** Without them the page falls back to the system font.

## License

The code is [MIT](LICENSE). The text describes my own projects.
