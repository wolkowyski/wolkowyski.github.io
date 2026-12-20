// "Updated on" in the footers: the date of the last commit, so it changes only when the site does.
import { execFileSync } from "node:child_process";
import { t, type Lang } from "../i18n";

let when: Date | null = null;
export function lastCommit(): Date {
  if (!when) {
    try {
      when = new Date(execFileSync("git", ["log", "-1", "--format=%cI"], { encoding: "utf8" }).trim());
    } catch {
      when = new Date(); // outside a git checkout: the build date
    }
    if (isNaN(when.getTime())) when = new Date();
  }
  return when;
}

export function updatedOn(lang: Lang): string {
  const day = new Intl.DateTimeFormat(lang === "es" ? "es-AR" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(lastCommit());
  return t("Actualizado el {d}.", lang).replace("{d}", day);
}
