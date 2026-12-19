// Every built page goes through finishPage: the English copies are translated here, from the
// Spanish markup, and every page gets its links resolved for its language and the base path.
import { defineMiddleware } from "astro:middleware";
import { finishPage, type Lang } from "./i18n";

export const onRequest = defineMiddleware(async (ctx, next) => {
  const res = await next();
  if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
  const base = import.meta.env.BASE_URL;
  const path = ctx.url.pathname.startsWith(base)
    ? ctx.url.pathname.slice(base.length)
    : ctx.url.pathname.replace(/^\//, "");
  const lang: Lang = path.startsWith("en/") ? "en" : "es";
  const page = lang === "en" ? path.slice(3) : path;
  const missing = new Set<string>();
  const html = finishPage(await res.text(), lang, base, page === "404.html" ? "" : page, missing);
  if (missing.size)
    throw new Error(
      `${ctx.url.pathname}: texts without an English version in src/i18n/en.json:\n  ${[...missing].join("\n  ")}`,
    );
  return new Response(html, res);
});
