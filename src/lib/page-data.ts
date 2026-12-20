// What each page's scripts draw, in the page's language. It goes into the page as JSON
// (src/components/PageData.astro) and the scripts read it from src/scripts/page-data.js.
// Only texts written in Spanish are translated: names of products, courses and technologies stay as they are.
import { t, type Lang } from "../i18n";
import { areas, projects, flyrank, subjects, labs, certificates } from "../data";
import { responsiveImage, thumbnail } from "./images";

function translator(lang: Lang) {
  return (text: string) => {
    const missing = new Set<string>();
    const out = t(text, lang, missing);
    if (missing.size) throw new Error(`src/data: text without an English version in src/i18n/en.json:\n  ${text}`);
    return out;
  };
}

const translateLinks = (tr: (s: string) => string, links: { label: string; url: string }[]) =>
  links.map((l) => ({ ...l, label: tr(l.label) }));

// The screenshot shown inside a project's cell on the map, by preview kind (src/scripts/previews.js).
const PREVIEW_FILES = { tab: "competitor-watch.webp", ld: "light-designer.webp" };
const PREVIEW_WIDTH = 960;

export async function projectsData(lang: Lang) {
  const tr = translator(lang);
  const numa = lang === "en" ? "numa-monitor-en.webp" : "numa-monitor-es.webp";
  return {
    previews: {
      numa: await thumbnail(numa, PREVIEW_WIDTH),
      tab: await thumbnail(PREVIEW_FILES.tab, PREVIEW_WIDTH),
      ld: await thumbnail(PREVIEW_FILES.ld, PREVIEW_WIDTH),
    },
    areas: areas.map((a) => ({
      ...a,
      name: tr(a.name),
      shortName: tr(a.shortName),
      description: tr(a.description),
    })),
    projects: projects.map(({ screenshots, ...p }) => ({
      ...p,
      stat: tr(p.stat),
      statLabel: tr(p.statLabel),
      title: tr(p.title),
      badge: p.badge && tr(p.badge),
      origin: tr(p.origin),
      summary: tr(p.summary),
      oneLiner: tr(p.oneLiner),
      role: p.role && tr(p.role),
      stack: p.stack.map((s) => (s === "Pseudocódigo" ? tr(s) : s)),
      links: translateLinks(tr, p.links),
      related: p.related?.map((r) => ({ ...r, note: tr(r.note) })),
      screenshotCount: screenshots.length,
    })),
  };
}

// The viewer shows a screenshot across a phone and in about 60% of a wide screen.
const SCREENSHOT_WIDTHS = [480, 960, 1600];
const THUMBNAIL_WIDTH = 192; // 96 CSS pixels at 2x

async function screenshot(file: string) {
  return { ...(await responsiveImage(file, SCREENSHOT_WIDTHS)), thumbnail: await thumbnail(file, THUMBNAIL_WIDTH) };
}

/** Each project's screenshots, for the viewer on the projects page. */
export async function screenshotsData(lang: Lang) {
  const tr = translator(lang);
  const entries = await Promise.all(
    projects.map(async (p) => [
      p.id,
      await Promise.all(
        p.screenshots.map(async (s) => ({
          alt: s.alt && tr(s.alt),
          ...(await screenshot(s.file)),
          light: s.lightFile && { alt: s.lightAlt && tr(s.lightAlt), ...(await screenshot(s.lightFile)) },
        })),
      ),
    ]),
  );
  return Object.fromEntries(entries);
}

export async function flyrankData(lang: Lang) {
  const tr = translator(lang);
  const images = await Promise.all(flyrank.cases.map((c) => responsiveImage(c.image.file, [480, 960])));
  return {
    tracks: flyrank.tracks.map((track) => ({
      ...track,
      legend: tr(track.legend),
      caption: tr(track.caption),
      tasks: track.tasks.map((task) => ({
        ...task,
        summary: tr(task.summary),
        outcome: task.outcome && tr(task.outcome),
        links: translateLinks(tr, task.links),
      })),
    })),
    cases: flyrank.cases.map((c, i) => ({
      ...c,
      kicker: tr(c.kicker),
      lede: tr(c.lede),
      facts: c.facts.map((f) => ({ value: tr(f.value), label: tr(f.label) })),
      highlights: c.highlights.map(tr),
      links: translateLinks(tr, c.links),
      image: { ...images[i], alt: tr(c.image.alt) },
      caption: c.caption && tr(c.caption),
    })),
  };
}

export function subjectsData(lang: Lang) {
  const tr = translator(lang);
  return {
    areas: subjects.areas.map((a) => ({ ...a, name: tr(a.name) })),
    subjects: subjects.subjects.map((s) => ({
      ...s,
      name: tr(s.name),
      projects: s.projects?.map((p) => ({ ...p, title: tr(p.title) })),
    })),
  };
}

export function labsData(lang: Lang) {
  const tr = translator(lang);
  return labs.map((l) => ({ ...l, name: tr(l.name) }));
}

export function certificatesData(lang: Lang) {
  const tr = translator(lang);
  return {
    issuers: certificates.issuers.map((i) => ({
      ...i,
      name: tr(i.name),
      certificates: i.certificates?.map((c) => ({ ...c, title: tr(c.title), detail: c.detail && tr(c.detail) })),
    })),
    academy: certificates.academy.map((g) => ({ ...g, name: tr(g.name) })),
  };
}
