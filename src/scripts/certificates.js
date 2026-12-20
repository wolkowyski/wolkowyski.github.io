import { $, escapeHtml, prefersReducedMotion, docTop } from "./core.js";
import { t, tf, formatDate, href } from "./i18n.js";
import { pageData } from "./page-data.js";

/* ================= PASANTÍA Y CERTIFICADOS ================= */
(function () {
  const internship = $("#pasantia");
  if (internship) {
    if (prefersReducedMotion()) internship.classList.add("on");
    new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) internship.classList.add("on");
      },
      { threshold: 0.4 },
    ).observe(internship);
  }
  if (!$("#folds")) return;
  /* the certificates by issuer, and the Anthropic Academy courses in groups (src/data/certificates.json) */
  const { issuers: ISSUERS, academy: ACADEMY_GROUPS } = pageData.certificates;
  const COURSES = ACADEMY_GROUPS.flatMap((g) => g.courses);
  const certificateCount = (p) => (p.certificates ? p.certificates.length : COURSES.length);
  const verifyLink = (c) => '<a href="' + c.verifyUrl + '">' + t("Verificar") + "</a>";
  const folds = $("#folds"),
    tiles = $("#clist"),
    panel = $("#cpanel"),
    panelTitle = $("#cpt");
  let openIssuerId = "";
  const EMBLEMS = {
    fr: '<span class="em"><i style="--k:#e0a43a"></i><i style="--k:#7d9bff"></i><i style="--k:#c58cf0"></i></span>',
    an: '<span class="em th" style="background-image:url(' + href("/academy/claude-code-in-action.webp") + ')"></span>',
    aws: '<span class="em mono">AWS</span>',
    inf: '<span class="em mono">INF</span>',
    ja: '<span class="em mono">JA</span>',
  };
  // The count on the folder is light on dark folders and dark on light ones, so it keeps a 4.5:1 contrast.
  const luminance = (hex) =>
    [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const countColor = (hex) => (luminance(hex) > 0.18 ? "#0e1311" : "#ffffffd9");
  folds.innerHTML = ISSUERS.map((p) => {
    const img = p.image ? 'style="background-image:url(' + href("/academy/" + p.image) + ')"' : "";
    return (
      '<button type="button" class="fold" data-pile="' +
      p.id +
      '" aria-expanded="false" aria-controls="cpanel" style="--c:' +
      p.color +
      ";--on:" +
      countColor(p.color) +
      '"><span class="art"><span class="bk"></span>' +
      (certificateCount(p) > 1 ? '<span class="pp"></span>' : "") +
      '<span class="pp" ' +
      img +
      '></span><span class="fr" aria-hidden="true">' +
      certificateCount(p) +
      '</span><span class="lb" aria-hidden="true">' +
      EMBLEMS[p.id] +
      "</span></span><b>" +
      escapeHtml(p.name) +
      "</b><small>" +
      (certificateCount(p) === 1 ? t("1 certificado") : tf("{n} certificados", { n: certificateCount(p) })) +
      "</small></button>"
    );
  }).join("");
  function showIssuer(id) {
    openIssuerId = id;
    folds.querySelectorAll(".fold").forEach((b) => b.setAttribute("aria-expanded", b.dataset.pile === id));
    if (!id) {
      panel.classList.remove("open");
      return;
    }
    const p = ISSUERS.find((x) => x.id === id);
    let html = "",
      i = 0;
    if (id === "an") {
      const featured = COURSES.filter((c) => c.featured);
      html +=
        '<p class="cgroup">' +
        t("Destacados") +
        "</p>" +
        featured
          .map(
            (c) =>
              '<div class="ctile feat" style="--i:' +
              i++ +
              ';--c:#6c9bcf"><a class="th" href="' +
              href("/academy/" + c.id + ".pdf") +
              '" style="background-image:url(' +
              href("/academy/" + c.id + ".webp") +
              ')" aria-label="' +
              escapeHtml(tf("Certificado de {c}, en PDF", { c: c.title })) +
              '"></a><div><b>' +
              c.title +
              "</b><span>" +
              formatDate(c.completedOn) +
              "</span>" +
              verifyLink(c) +
              "</div></div>",
          )
          .join("");
      for (const g of ACADEMY_GROUPS) {
        const rest = g.courses.filter((c) => !c.featured);
        if (!rest.length) continue;
        html +=
          '<p class="cgroup">' +
          escapeHtml(g.name) +
          "</p>" +
          rest
            .map(
              (c) =>
                '<div class="ctile" style="--i:' +
                i++ +
                ';--c:#6c9bcf"><b>' +
                c.title +
                "</b><span>" +
                formatDate(c.completedOn) +
                "</span>" +
                verifyLink(c) +
                "</div>",
            )
            .join("");
      }
    } else {
      html = p.certificates
        .map(
          (c) =>
            '<div class="ctile" style="--i:' +
            i++ +
            ";--c:" +
            c.color +
            '"><b>' +
            escapeHtml(c.title) +
            "</b><span>" +
            (c.completedOn ? tf("Trayecto completo, {d}", { d: formatDate(c.completedOn) }) : escapeHtml(c.detail)) +
            "</span>" +
            (id === "fr"
              ? '<a href="' + href("/flyrank/#f-cert") + '">' + t("Ver en la pasantía") + "</a>"
              : c.verifyUrl
                ? '<a href="' + c.verifyUrl + '">' + t("Verificar") + "</a>"
                : "") +
            "</div>",
        )
        .join("");
    }
    panelTitle.textContent =
      p.name + (certificateCount(p) > 1 ? ", " + tf("{n} certificados", { n: certificateCount(p) }) : "");
    tiles.innerHTML = html;
    tiles.scrollLeft = 0;
    panel.classList.add("open");
  }
  folds.addEventListener("click", (e) => {
    const b = e.target.closest(".fold");
    if (b) showIssuer(openIssuerId === b.dataset.pile ? "" : b.dataset.pile);
  });
  $("#cprev").addEventListener("click", () =>
    tiles.scrollBy({ left: -tiles.clientWidth * 0.8, behavior: prefersReducedMotion() ? "auto" : "smooth" }),
  );
  $("#cnext").addEventListener("click", () =>
    tiles.scrollBy({ left: tiles.clientWidth * 0.8, behavior: prefersReducedMotion() ? "auto" : "smooth" }),
  );
  $("#cpx").addEventListener("click", () => {
    const f = folds.querySelector('[data-pile="' + openIssuerId + '"]');
    showIssuer("");
    if (f) f.focus();
  });
  /* #academy, el enlace del CV y del perfil de GitHub, abre la carpeta de Anthropic Academy */
  const openAcademyFromHash = (jump) => {
    if (location.hash !== "#academy") return;
    showIssuer("an");
    const top = docTop($("#certificados")) - 70;
    scrollTo({ top, behavior: prefersReducedMotion() || jump ? "auto" : "smooth" });
  };
  addEventListener("hashchange", () => openAcademyFromHash(false));
  if (location.hash === "#academy") requestAnimationFrame(() => openAcademyFromHash(true));
})();
