import { $, esc, RM, docTop } from "./core.js";
import { t, tf, fmtDate, href } from "./i18n.js";
import { pageData } from "./page-data.js";

/* ================= PASANTÍA Y CERTIFICADOS ================= */
(function () {
  const box = $("#pasantia");
  if (box) {
    if (RM()) box.classList.add("on");
    new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) box.classList.add("on");
      },
      { threshold: 0.4 },
    ).observe(box);
  }
  if (!$("#folds")) return;
  /* the certificates by issuer, and the Anthropic Academy courses in groups (src/data/certificates.json) */
  const { issuers: PILES, academy: ACAD } = pageData.certificates;
  const COURSES = ACAD.flatMap((g) => g.courses);
  const count = (p) => (p.certificates ? p.certificates.length : COURSES.length);
  const fd = fmtDate;
  const vlink = (c) => '<a href="' + c.verifyUrl + '">' + t("Verificar") + "</a>";
  const folds = $("#folds"),
    list = $("#clist"),
    panel = $("#cpanel"),
    cpt = $("#cpt");
  let cur = "";
  const EM = {
    fr: '<span class="em"><i style="--k:#e0a43a"></i><i style="--k:#7d9bff"></i><i style="--k:#c58cf0"></i></span>',
    an: '<span class="em th" style="background-image:url(' + href("/academy/claude-code-in-action.webp") + ')"></span>',
    aws: '<span class="em mono">AWS</span>',
    inf: '<span class="em mono">INF</span>',
    ja: '<span class="em mono">JA</span>',
  };
  folds.innerHTML = PILES.map((p) => {
    const img = p.image ? 'style="background-image:url(' + href("/academy/" + p.image) + ')"' : "";
    return (
      '<button type="button" class="fold" data-pile="' +
      p.id +
      '" aria-expanded="false" aria-controls="cpanel" style="--c:' +
      p.color +
      '"><span class="art"><span class="bk"></span>' +
      (count(p) > 1 ? '<span class="pp"></span>' : "") +
      '<span class="pp" ' +
      img +
      '></span><span class="fr" aria-hidden="true">' +
      count(p) +
      '</span><span class="lb" aria-hidden="true">' +
      EM[p.id] +
      "</span></span><b>" +
      esc(p.name) +
      "</b><small>" +
      (count(p) === 1 ? t("1 certificado") : tf("{n} certificados", { n: count(p) })) +
      "</small></button>"
    );
  }).join("");
  function show(id) {
    cur = id;
    folds.querySelectorAll(".fold").forEach((b) => b.setAttribute("aria-expanded", b.dataset.pile === id));
    if (!id) {
      panel.classList.remove("open");
      return;
    }
    const p = PILES.find((x) => x.id === id);
    let h = "",
      i = 0;
    if (id === "an") {
      const feat = COURSES.filter((c) => c.featured);
      h +=
        '<p class="cgroup">' +
        t("Destacados") +
        "</p>" +
        feat
          .map(
            (c) =>
              '<div class="ctile feat" style="--i:' +
              i++ +
              ';--c:#6c9bcf"><a class="th" href="' +
              href("/academy/" + c.id + ".pdf") +
              '" style="background-image:url(' +
              href("/academy/" + c.id + ".webp") +
              ')" aria-label="' +
              esc(tf("Certificado de {c}, en PDF", { c: c.title })) +
              '"></a><div><b>' +
              c.title +
              "</b><span>" +
              fd(c.completedOn) +
              "</span>" +
              vlink(c) +
              "</div></div>",
          )
          .join("");
      for (const g of ACAD) {
        const rest = g.courses.filter((c) => !c.featured);
        if (!rest.length) continue;
        h +=
          '<p class="cgroup">' +
          esc(g.name) +
          "</p>" +
          rest
            .map(
              (c) =>
                '<div class="ctile" style="--i:' +
                i++ +
                ';--c:#6c9bcf"><b>' +
                c.title +
                "</b><span>" +
                fd(c.completedOn) +
                "</span>" +
                vlink(c) +
                "</div>",
            )
            .join("");
      }
    } else {
      h = p.certificates
        .map(
          (c) =>
            '<div class="ctile" style="--i:' +
            i++ +
            ";--c:" +
            c.color +
            '"><b>' +
            esc(c.title) +
            "</b><span>" +
            (c.completedOn ? tf("Trayecto completo, {d}", { d: fd(c.completedOn) }) : esc(c.detail)) +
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
    cpt.textContent = p.name + (count(p) > 1 ? ", " + tf("{n} certificados", { n: count(p) }) : "");
    list.innerHTML = h;
    list.scrollLeft = 0;
    panel.classList.add("open");
  }
  folds.addEventListener("click", (e) => {
    const b = e.target.closest(".fold");
    if (b) show(cur === b.dataset.pile ? "" : b.dataset.pile);
  });
  $("#cprev").addEventListener("click", () =>
    list.scrollBy({ left: -list.clientWidth * 0.8, behavior: RM() ? "auto" : "smooth" }),
  );
  $("#cnext").addEventListener("click", () =>
    list.scrollBy({ left: list.clientWidth * 0.8, behavior: RM() ? "auto" : "smooth" }),
  );
  $("#cpx").addEventListener("click", () => {
    const f = folds.querySelector('[data-pile="' + cur + '"]');
    show("");
    if (f) f.focus();
  });
  /* #academy, el enlace del CV y del perfil de GitHub, abre la carpeta de Anthropic Academy */
  const academy = (jump) => {
    if (location.hash !== "#academy") return;
    show("an");
    const top = docTop($("#certificados")) - 70;
    scrollTo({ top, behavior: RM() || jump ? "auto" : "smooth" });
  };
  addEventListener("hashchange", () => academy(false));
  if (location.hash === "#academy") requestAnimationFrame(() => academy(true));
})();
