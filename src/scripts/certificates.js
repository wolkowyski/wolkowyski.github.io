import { $, esc, RM, docTop } from "./core.js";
import { t, tf, fmtDate, href } from "./i18n.js";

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
  const ACAD = [
    [
      "Desarrollo sobre la plataforma de Claude",
      [
        ["building-with-the-claude-api", "Building with the Claude API", "2026-07-28", 1],
        ["claude-platform-101", "Claude Platform 101", "2026-07-28", 0],
        ["mcp-introduction", "Introduction to Model Context Protocol", "2026-07-29", 0],
        ["mcp-advanced-topics", "Model Context Protocol: Advanced Topics", "2026-07-29", 1],
        ["claude-amazon-bedrock", "Claude with Amazon Bedrock", "2026-07-30", 0],
        ["claude-google-cloud", "Claude on Google Cloud", "2026-07-29", 0],
      ],
    ],
    [
      "Claude Code y agentes",
      [
        ["claude-code-101", "Claude Code 101", "2026-07-27", 0],
        ["claude-code-in-action", "Claude Code in Action", "2026-07-27", 1],
        ["agent-skills", "Introduction to agent skills", "2026-07-29", 0],
        ["subagents", "Introduction to subagents", "2026-07-29", 1],
      ],
    ],
    [
      "AI Fluency y uso de Claude",
      [
        ["ai-fluency-framework-foundations", "AI Fluency: Framework & Foundations", "2026-07-27", 0],
        ["ai-capabilities-limitations", "AI Capabilities and Limitations", "2026-07-27", 0],
        ["ai-fluency-builders", "AI Fluency for Builders", "2026-07-27", 0],
        ["claude-101", "Claude 101", "2026-07-27", 0],
        ["claude-cowork", "Introduction to Claude Cowork", "2026-07-27", 0],
        ["ai-fluency-students", "AI Fluency for students", "2026-07-27", 0],
        ["ai-fluency-small-businesses", "AI Fluency for Small Businesses", "2026-07-27", 0],
        ["ai-fluency-educators", "AI Fluency for educators", "2026-07-27", 0],
        ["teaching-ai-fluency", "Teaching AI Fluency", "2026-07-27", 0],
        ["ai-fluency-nonprofits", "AI Fluency for nonprofits", "2026-07-27", 0],
      ],
    ],
  ];
  const fd = fmtDate,
    SKC = {
      "building-with-the-claude-api": "https://verify.skilljar.com/c/hode8qkmys8e",
      "claude-platform-101": "https://verify.skilljar.com/c/pz2vg57pgefr",
      "mcp-introduction": "https://verify.skilljar.com/c/rfbdvhsya3no",
      "mcp-advanced-topics": "https://verify.skilljar.com/c/gkug5yywkbnt",
      "claude-amazon-bedrock": "https://verify.skilljar.com/c/tcz3sxwxmhmc",
      "claude-google-cloud": "https://verify.skilljar.com/c/7qdg8wppqkpe",
      "claude-code-101": "https://verify.skilljar.com/c/gmn3sewox3e7",
      "claude-code-in-action": "https://verify.skilljar.com/c/fdkisc7uuj53",
      "agent-skills": "https://verify.skilljar.com/c/qsbjsdkmpeiy",
      subagents: "https://verify.skilljar.com/c/gjcfozq93njh",
      "ai-fluency-framework-foundations": "https://verify.skilljar.com/c/2tek5p3me734",
      "ai-capabilities-limitations": "https://verify.skilljar.com/c/ro8ahd4xqu98",
      "ai-fluency-builders": "https://verify.skilljar.com/c/ipkq3wbi3udr",
      "claude-101": "https://verify.skilljar.com/c/4n9hztx8qsqh",
      "claude-cowork": "https://verify.skilljar.com/c/3dq5hak3tnye",
      "ai-fluency-students": "https://verify.skilljar.com/c/cp6jeyv8nrpb",
      "ai-fluency-small-businesses": "https://verify.skilljar.com/c/7xiept9viwf8",
      "ai-fluency-educators": "https://verify.skilljar.com/c/vgdikmp4qp3y",
      "teaching-ai-fluency": "https://verify.skilljar.com/c/b4pwferfgg8v",
      "ai-fluency-nonprofits": "https://verify.skilljar.com/c/gsavjhuez2ss",
    };
  const vlink = (c) => '<a href="' + SKC[c[0]] + '">' + t("Verificar") + "</a>";
  const PILES = [
    {
      id: "fr",
      name: "FlyRank AI",
      c: "#183f31",
      n: 3,
      cls: "fr",
      items: [
        ["AI Fluency", "2026-10-07", "#80550c"],
        ["Backend AI Engineering", "2026-10-16", "#2f4fa8"],
        ["Front-end AI Engineering", "2026-12-07", "#6b3a8a"],
      ],
    },
    {
      id: "an",
      name: "Anthropic Academy",
      c: "#6c9bcf",
      c2: "#c9c8d9",
      n: 20,
      img: href("/academy/building-with-the-claude-api.webp"),
    },
    {
      id: "aws",
      name: "AWS Academy",
      c: "#e3d3a8",
      n: 1,
      items: [
        [
          "Generative AI Foundations",
          "12 h, 2026",
          "#b08a2e",
          "https://www.credly.com/badges/45460ab6-fbf3-4e7f-88d4-d617ce499073",
        ],
      ],
    },
    {
      id: "inf",
      name: "Informatorio, Chaco",
      c: "#c9d6e3",
      n: 2,
      items: [
        [
          "Desarrollo Web: Python, Django, SQL, POO y programación funcional",
          "200 h, 2025",
          "#4a6f95",
          "https://campus-informatorio.chaco.gob.ar/mod/customcert/verify_certificate.php?code=8t2eyH3d4r&qrcode=1",
        ],
        [
          "Introducción a la Programación: HTML, CSS, Git y GitHub",
          "56 h, 2025",
          "#4a6f95",
          "https://campus-informatorio.chaco.gob.ar/mod/customcert/verify_certificate.php?code=xCQI2jhhQb&qrcode=1",
        ],
      ],
    },
    {
      id: "ja",
      name: "Junior Achievement",
      c: "#e2cdc9",
      n: 1,
      items: [["Yo puedo programar", "16 h, 2023, con Microsoft", "#9a5a4e"]],
    },
  ];
  const folds = $("#folds"),
    list = $("#clist"),
    panel = $("#cpanel"),
    cpt = $("#cpt");
  let cur = "";
  const LABEL = {
    fr: t("Pasantía"),
    an: "Anthropic Academy",
    aws: "AWS Academy",
    inf: "Informatorio, Chaco",
    ja: "Junior Achievement",
  };
  const EM = {
    fr: '<span class="em"><i style="--k:#e0a43a"></i><i style="--k:#7d9bff"></i><i style="--k:#c58cf0"></i></span>',
    an: '<span class="em th" style="background-image:url(' + href("/academy/claude-code-in-action.webp") + ')"></span>',
    aws: '<span class="em mono">AWS</span>',
    inf: '<span class="em mono">INF</span>',
    ja: '<span class="em mono">JA</span>',
  };
  const COL = { fr: "#2c5a46", an: "#5a86b8", aws: "#b8954a", inf: "#6f8eae", ja: "#a87a70" };
  folds.innerHTML = PILES.map((p) => {
    const img = p.img ? 'style="background-image:url(' + p.img + ')"' : "";
    return (
      '<button type="button" class="fold" data-pile="' +
      p.id +
      '" aria-expanded="false" aria-controls="cpanel" style="--c:' +
      COL[p.id] +
      '"><span class="art"><span class="bk"></span>' +
      (p.n > 1 ? '<span class="pp"></span>' : "") +
      '<span class="pp" ' +
      img +
      '></span><span class="fr" aria-hidden="true">' +
      p.n +
      '</span><span class="lb" aria-hidden="true">' +
      EM[p.id] +
      "</span></span><b>" +
      LABEL[p.id] +
      "</b><small>" +
      (p.n === 1 ? t("1 certificado") : tf("{n} certificados", { n: p.n })) +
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
      const feat = ACAD.flatMap((g) => g[1]).filter((c) => c[3]);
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
              href("/academy/" + c[0] + ".pdf") +
              '" style="background-image:url(' +
              href("/academy/" + c[0] + ".webp") +
              ')" aria-label="' +
              esc(tf("Certificado de {c}, en PDF", { c: c[1] })) +
              '"></a><div><b>' +
              c[1] +
              "</b><span>" +
              fd(c[2]) +
              "</span>" +
              vlink(c) +
              "</div></div>",
          )
          .join("");
      for (const g of ACAD) {
        const rest = g[1].filter((c) => !c[3]);
        if (!rest.length) continue;
        h +=
          '<p class="cgroup">' +
          t(g[0].replace("Desarrollo sobre la plataforma de Claude", "Plataforma de Claude")) +
          "</p>" +
          rest
            .map(
              (c) =>
                '<div class="ctile" style="--i:' +
                i++ +
                ';--c:#6c9bcf"><b>' +
                c[1] +
                "</b><span>" +
                fd(c[2]) +
                "</span>" +
                vlink(c) +
                "</div>",
            )
            .join("");
      }
    } else {
      h = p.items
        .map(
          (c) =>
            '<div class="ctile" style="--i:' +
            i++ +
            ";--c:" +
            c[2] +
            '"><b>' +
            t(c[0]) +
            "</b><span>" +
            (id === "fr" ? tf("Trayecto completo, {d}", { d: fd(c[1]) }) : t(c[1])) +
            "</span>" +
            (id === "fr"
              ? '<a href="' + href("/flyrank/#f-cert") + '">' + t("Ver en la pasantía") + "</a>"
              : c[3]
                ? '<a href="' + c[3] + '">' + t("Verificar") + "</a>"
                : "") +
            "</div>",
        )
        .join("");
    }
    cpt.textContent = LABEL[id] + (p.n > 1 ? ", " + tf("{n} certificados", { n: p.n }) : "");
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
