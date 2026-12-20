// The site's data, checked against src/data/schema.ts when the site is built: a wrong field, a missing
// text or a reference to something that does not exist stops the build with the file and the reason.
import * as schema from "./schema";
import { hasImage } from "../lib/images";
import areasJson from "./areas.json";
import projectsJson from "./projects.json";
import flyrankJson from "./flyrank.json";
import subjectsJson from "./subjects.json";
import labsJson from "./labs.json";
import certificatesJson from "./certificates.json";
import { z } from "astro/zod";

function load<T extends z.ZodType>(name: string, shape: T, json: unknown): z.infer<T> {
  const result = shape.safeParse(json);
  if (!result.success) throw new Error(`src/data/${name}:\n${z.prettifyError(result.error)}`);
  return result.data;
}

function check(name: string, problems: string[]) {
  if (problems.length) throw new Error(`src/data/${name}:\n  ${problems.join("\n  ")}`);
}

function duplicates(ids: (string | number)[]) {
  return ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `repeated id ${id}`);
}

export const areas = load("areas.json", schema.areas, areasJson);
export const projects = load("projects.json", schema.projects, projectsJson);
export const flyrank = load("flyrank.json", schema.flyrank, flyrankJson);
export const subjects = load("subjects.json", schema.subjects, subjectsJson);
export const labs = load("labs.json", schema.labs, labsJson);
export const certificates = load("certificates.json", schema.certificates, certificatesJson);

const tasks = flyrank.tracks.flatMap((track) => track.tasks);
const hasCase = (id: string) => flyrank.cases.some((c) => c.id === id);

check("areas.json", duplicates(areas.map((a) => a.id)));

check("projects.json", [
  ...duplicates(projects.map((p) => p.id)),
  ...projects.flatMap((p) => [
    ...(p.related ?? []).filter((r) => !projects.some((q) => q.id === r.id)).map((r) => `${p.id}: no project ${r.id}`),
    ...(p.flyrankCase && !hasCase(p.flyrankCase) ? [`${p.id}: no FlyRank case ${p.flyrankCase}`] : []),
    ...(p.flyrankTask && !tasks.some((k) => k.id === p.flyrankTask)
      ? [`${p.id}: no FlyRank task ${p.flyrankTask}`]
      : []),
    ...p.screenshots
      .flatMap((s) => [s.file, s.lightFile ?? s.file])
      .filter((file) => !hasImage(file))
      .map((file) => `${p.id}: no image src/assets/img/${file}`),
  ]),
]);

check("flyrank.json", [
  ...duplicates([...flyrank.tracks.map((t) => t.id), ...tasks.map((k) => k.id), ...flyrank.cases.map((c) => c.id)]),
  ...flyrank.tracks.flatMap((track) => {
    const own = (id: string) => track.tasks.some((k) => k.id === id);
    const final = track.finalProject;
    return [
      ...(final?.taskIds ?? []).filter((id) => !own(id)).map((id) => `${track.id}: final project has no task ${id}`),
      ...(final && !hasCase(final.caseId) ? [`${track.id}: no case ${final.caseId}`] : []),
      ...track.tasks.filter((k) => k.caseId && !hasCase(k.caseId)).map((k) => `${k.id}: no case ${k.caseId}`),
      ...(track.tasks.filter((k) => k.final).length > 1 ? [`${track.id}: more than one final project`] : []),
    ];
  }),
  ...flyrank.cases.flatMap((c) => {
    const track = flyrank.tracks.find((t) => t.id === c.track);
    if (!track) return [`${c.id}: no track ${c.track}`];
    if (!hasImage(c.image.file)) return [`${c.id}: no image src/assets/img/${c.image.file}`];
    return c.taskIds.filter((id) => !track.tasks.some((k) => k.id === id)).map((id) => `${c.id}: no task ${id}`);
  }),
]);

check("subjects.json", [
  ...duplicates(subjects.areas.map((a) => a.id)),
  ...duplicates(subjects.subjects.map((s) => s.number)),
  ...subjects.subjects.flatMap((s) => [
    ...(subjects.areas.some((a) => a.id === s.area) ? [] : [`${s.number}: no area ${s.area}`]),
    ...[...s.requires.taken, ...s.requires.passed]
      .filter((n) => !subjects.subjects.some((r) => r.number === n && r.year < s.year))
      .map((n) => `${s.number}: requires ${n}, which is not a subject of an earlier year`),
  ]),
]);

check("labs.json", duplicates(labs.map((l) => l.id)));

check("certificates.json", [
  ...duplicates(certificates.issuers.map((i) => i.id)),
  ...duplicates(certificates.academy.flatMap((g) => g.courses.map((c) => c.id))),
  ...certificates.issuers.flatMap((i) =>
    (i.certificates ?? [])
      .filter((c) => !c.completedOn === !c.detail)
      .map((c) => `${i.id}: "${c.title}" needs either completedOn or detail`),
  ),
]);
