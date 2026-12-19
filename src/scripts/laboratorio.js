import { $, esc, RM } from "./core.js";
import { t, t as translate, tf } from "./i18n.js";
import { TOPO } from "./topo.js";
import { LABS, MAXC, labSVG } from "./lab-plan.js";

// Computer labs: the room plans, the network cover and the 3D classroom at the end.
(function () {
  const map = $("#lqmap"),
    det = $("#lqdet");
  let sel = "12";
  $("#lqTotal").textContent = LABS.reduce((a, r) => a + r.computers, 0);
  const pct = (v, t) => ((v / t) * 100).toFixed(2) + "%";
  map.innerHTML =
    labSVG("lqh", true) +
    LABS.map(
      (r) =>
        '<button type="button" class="lqroom" data-r="' +
        r.id +
        '" aria-pressed="false" style="left:' +
        pct(r.bounds.x, 1506) +
        ";top:" +
        pct(r.bounds.y, 817) +
        ";width:" +
        pct(r.bounds.width, 1506) +
        ";height:" +
        pct(r.bounds.height, 817) +
        '"><b>' +
        esc(r.name) +
        "</b><span>" +
        tf("{n} PCs", { n: r.computers }) +
        "</span></button>",
    ).join("");
  function show(id) {
    sel = id;
    const r = LABS.find((x) => x.id === id),
      cols = Math.max(...r.rows.map((q) => q.length));
    map.querySelectorAll(".lqroom").forEach((b) => b.setAttribute("aria-pressed", b.dataset.r === id));
    const used = new Set();
    r.rows.forEach((q) =>
      [...q].forEach((ch, ci) => {
        if (ch === "X") used.add(ci);
      }),
    );
    const colNo = (ci) => [...used].filter((c) => c <= ci).length;
    let k = 0,
      rn = 0;
    const cells = r.rows
      .map((q) => {
        if (q === "=") return '<i class="lqwall" aria-hidden="true"></i>';
        const has = q.includes("X");
        if (has) rn++;
        let sc = 0;
        return [...q.padEnd(cols, " ")]
          .map((ch, ci) => {
            if (ch === "X") {
              sc++;
              const lab = rn + "-" + (r.numberedInOrder ? sc : colNo(ci));
              return '<i class="lqpc" style="--k:' + k++ + '" title="PC ' + lab + '">' + lab + "</i>";
            }
            if (ch === "m") return '<i class="lqm" aria-hidden="true"></i>';
            return '<i aria-hidden="true"></i>';
          })
          .join("");
      })
      .join("");
    det.innerHTML =
      "<h3>" +
      esc(r.name) +
      '</h3><p class="n">' +
      tf("{n} computadoras", { n: r.computers }) +
      '</p><div class="lqplan" role="img" aria-label="' +
      esc(tf("Plano de {r} con {n} puestos", { r: r.name, n: r.computers })) +
      '" style="grid-template-columns:repeat(' +
      cols +
      ",calc((100% - " +
      (MAXC - 1) * 5 +
      "px) / " +
      MAXC +
      '))">' +
      cells +
      "</div>";
  }
  map.addEventListener("click", (e) => {
    const b = e.target.closest(".lqroom");
    if (b) show(b.dataset.r);
  });
  show(sel);
})();
(function () {
  const cv = $("#lqnet"),
    cx = cv && cv.getContext ? cv.getContext("2d") : null;
  let W = 0,
    H = 0,
    dpr = 1,
    pcs = [],
    sw = [],
    pk = [],
    raf = 0,
    last = 0,
    vis = true,
    acc = 0;
  function layout() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    cv.width = Math.max(1, (W * dpr) | 0);
    cv.height = Math.max(1, (H * dpr) | 0);
    const old = pcs;
    pcs = [];
    sw = [];
    const x0 = W * 0.17,
      x1 = W * 0.97,
      cw = (x1 - x0) / LABS.length,
      top = H * 0.42,
      bot = H * 0.84;
    const w = cw * 0.84,
      G = LABS.map((L) => {
        const cols = Math.max(3, Math.round(Math.sqrt((L.computers * w) / (bot - top))));
        return { cols, cs: Math.min(w / cols, (bot - top) / Math.ceil(L.computers / cols)) };
      }),
      CS = Math.min(...G.map((g) => g.cs));
    LABS.forEach((L, i) => {
      const cx0 = x0 + cw * i + cw * 0.08,
        cs = CS,
        cols = Math.min(L.computers, Math.max(G[i].cols, Math.floor(w / cs)));
      const s = { x: cx0 + w / 2, y: H * 0.3, name: L.name, first: pcs.length };
      sw.push(s);
      for (let k = 0; k < L.computers; k++) {
        const c = k % cols,
          rr = (k / cols) | 0,
          id = pcs.length;
        pcs.push({
          x: cx0 + (w - cs * cols) / 2 + c * cs + cs / 2,
          y: top + rr * cs + cs / 2,
          s: cs * 0.62,
          on: old[id] ? old[id].on : 0,
          sw: i,
        });
      }
      s.last = pcs.length;
    });
  }
  const SV = () => ({ x: W * 0.075, y: H * 0.3 });
  function spawn() {
    if (!sw.length) return;
    const i = (Math.random() * sw.length) | 0,
      s = sw[i];
    const off = pcs
        .slice(s.first, s.last)
        .map((p, k) => (p.on < 0.3 ? k : -1))
        .filter((k) => k >= 0),
      k =
        off.length && Math.random() < 0.8
          ? off[(Math.random() * off.length) | 0]
          : (Math.random() * (s.last - s.first)) | 0;
    pk.push({ s: i, p: s.first + k, u: 0 });
  }
  function step(dt) {
    acc += dt;
    const every = pcs.some((p) => p.on < 0.3) ? 90 : 420;
    while (acc > every) {
      acc -= every;
      spawn();
    }
    for (const q of pk) q.u += dt / 1500;
    for (const q of pk)
      if (q.u >= 1) {
        pcs[q.p].on = 1;
      }
    pk = pk.filter((q) => q.u < 1);
    for (const p of pcs) if (p.on > 0.42) p.on = Math.max(0.42, p.on - dt / 2600);
  }
  function pos(q) {
    const S = SV(),
      s = sw[q.s],
      p = pcs[q.p],
      u = q.u,
      busY = H * 0.18;
    const a = [
      [S.x, S.y],
      [S.x, busY],
      [s.x, busY],
      [s.x, s.y],
      [p.x, p.y],
    ];
    const L = [];
    let tot = 0;
    for (let i = 1; i < a.length; i++) {
      const d = Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]);
      L.push(d);
      tot += d;
    }
    let d = u * tot;
    for (let i = 0; i < L.length; i++) {
      if (d <= L[i]) {
        const f = L[i] ? d / L[i] : 0;
        return [a[i][0] + (a[i + 1][0] - a[i][0]) * f, a[i][1] + (a[i + 1][1] - a[i][1]) * f];
      }
      d -= L[i];
    }
    return a[4];
  }
  function draw(t) {
    if (!sw.length) return;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.fillStyle = "#1b201d";
    cx.fillRect(0, 0, W, H);
    cx.strokeStyle = "rgba(236,235,228,.05)";
    cx.lineWidth = 1;
    cx.beginPath();
    for (let x = 12; x < W; x += 24) {
      cx.moveTo(x, 0);
      cx.lineTo(x, H);
    }
    for (let y = 12; y < H; y += 24) {
      cx.moveTo(0, y);
      cx.lineTo(W, y);
    }
    cx.stroke();
    const S = SV(),
      busY = H * 0.18;
    cx.strokeStyle = "rgba(159,184,170,.45)";
    cx.lineWidth = 1.5;
    cx.beginPath();
    cx.moveTo(S.x, S.y);
    cx.lineTo(S.x, busY);
    cx.lineTo(sw[sw.length - 1].x, busY);
    for (const s of sw) {
      cx.moveTo(s.x, busY);
      cx.lineTo(s.x, s.y);
    }
    cx.stroke();
    cx.strokeStyle = "rgba(159,184,170,.12)";
    cx.lineWidth = 1;
    cx.beginPath();
    for (const p of pcs) {
      const s = sw[p.sw];
      cx.moveTo(s.x, s.y);
      cx.lineTo(p.x, p.y);
    }
    cx.stroke();
    const rw = Math.max(22, W * 0.045),
      rh = Math.max(46, H * 0.34);
    cx.fillStyle = "#2a312d";
    cx.strokeStyle = "#9fb8aa";
    cx.lineWidth = 1.5;
    cx.fillRect(S.x - rw / 2, S.y - rh * 0.15, rw, rh);
    cx.strokeRect(S.x - rw / 2, S.y - rh * 0.15, rw, rh);
    for (let k = 0; k < 5; k++) {
      const y = S.y - rh * 0.15 + 8 + (k * (rh - 14)) / 5;
      cx.fillStyle = "#3a433e";
      cx.fillRect(S.x - rw / 2 + 4, y, rw - 8, (rh - 14) / 5 - 3);
      cx.fillStyle = Math.sin(t * 0.008 + k * 2) > 0.2 ? "#7fe0a8" : "#2f5f45";
      cx.fillRect(S.x + rw / 2 - 8, y + 2, 3, 3);
    }
    cx.font = "600 " + Math.max(10, Math.min(13, W * 0.012)) + "px Fragment Mono,monospace";
    cx.fillStyle = "#9fb8aa";
    cx.textAlign = "center";
    cx.fillText(translate("servidor"), S.x, S.y + rh * 0.85 + 14);
    for (const s of sw) {
      cx.fillStyle = "#9fb8aa";
      cx.fillRect(s.x - 7, s.y - 4, 14, 8);
      cx.fillText(s.name, s.x, H * 0.95);
    }
    for (const p of pcs) {
      const h = p.s,
        w = h * 1.25;
      cx.fillStyle = "#2a312d";
      cx.fillRect(p.x - w / 2, p.y - h / 2, w, h);
      if (p.on > 0) {
        cx.fillStyle = "rgba(127,224,168," + (0.25 + 0.75 * p.on) + ")";
        cx.fillRect(p.x - w / 2 + 1.5, p.y - h / 2 + 1.5, w - 3, h - 3);
        if (p.on > 0.8) {
          cx.fillStyle = "rgba(127,224,168," + (0.35 * (p.on - 0.8)) / 0.2 + ")";
          cx.beginPath();
          cx.arc(p.x, p.y, h * 1.4, 0, 7);
          cx.fill();
        }
      }
    }
    for (const q of pk) {
      const [x, y] = pos(q);
      const g = cx.createRadialGradient(x, y, 0, x, y, 7);
      g.addColorStop(0, "rgba(255,255,255,.95)");
      g.addColorStop(0.4, "rgba(127,224,168,.6)");
      g.addColorStop(1, "rgba(127,224,168,0)");
      cx.fillStyle = g;
      cx.fillRect(x - 7, y - 7, 14, 14);
    }
  }
  function loop(t) {
    raf = 0;
    const dt = last ? Math.min(60, t - last) : 16;
    last = t;
    if (!W) layout();
    step(dt);
    draw(t);
    if (!RM() && vis && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function kick() {
    if (cx && !raf) raf = requestAnimationFrame(loop);
  }
  function replay() {
    for (const p of pcs) p.on = 0;
    pk = [];
    last = 0;
    if (RM()) for (const p of pcs) p.on = 0.6;
    kick();
  }
  if (cx) {
    layout();
    if (RM()) for (const p of pcs) p.on = 0.6;
    if (window.ResizeObserver)
      new ResizeObserver(() => {
        layout();
        kick();
      }).observe(cv);
    if (window.IntersectionObserver)
      new IntersectionObserver((es) => {
        vis = es[0].isIntersecting;
        kick();
      }).observe(cv);
    document.addEventListener("visibilitychange", kick);
    kick();
  }
  return { replay: cx ? replay : () => {}, kick };
})();
(function () {
  const cv = $("#lqroom3d"),
    stage = $("#lqstage"),
    say = $("#lqsay"),
    cx = cv && cv.getContext ? cv.getContext("2d") : null;
  let W = 0,
    H = 0,
    dpr = 1,
    S = 1,
    OX = 0,
    OY = 0,
    raf = 0,
    t0 = 0,
    vis = true,
    mx = 0,
    my = 0,
    line = 0,
    lastLine = 0,
    tid = 0;
  const RW = 11,
    RD = 9,
    RH = 3.2,
    PX = 5.4,
    PY = 5.4,
    LINES = [
      "¡Gracias por pasar!",
      "Acá me encontrás cuando una PC no arranca.",
      "Las 110 están listas para la próxima clase.",
      "¿Charlamos? Volvé a los proyectos.",
    ].map((s) => t(s));
  const DESK = [];
  for (const y of [3, 4.7, 6.4]) for (const x of [1.2, 2.2, 3.2, 4.2, 6.6, 7.6, 8.6, 9.6]) DESK.push({ x, y });
  DESK.sort((a, b) => a.y - b.y || a.x - b.x);
  DESK.forEach((d, i) => (d.k = i));
  function layout() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    cv.width = Math.max(1, (W * dpr) | 0);
    cv.height = Math.max(1, (H * dpr) | 0);
    const c = 0.866,
      sx = (RW + RD) * c,
      sy = (RW + RD) * 0.5 + RH;
    S = Math.min(W / sx, H / sy) * 0.92;
    OX = W / 2 + ((RD - RW) * c * S) / 2;
    OY = (H - sy * S) / 2 + RH * S;
  }
  const P = (x, y, z) => [
    OX + (x - y) * 0.866 * S + mx * (z + 1) * 3,
    OY + (x + y) * 0.5 * S - z * S + my * (z + 1) * 2,
  ];
  function poly(pts, fill, stroke) {
    cx.beginPath();
    pts.forEach((p, i) => {
      const q = P(...p);
      if (i) cx.lineTo(q[0], q[1]);
      else cx.moveTo(q[0], q[1]);
    });
    cx.closePath();
    if (fill) {
      cx.fillStyle = fill;
      cx.fill();
    }
    if (stroke) {
      cx.strokeStyle = stroke;
      cx.lineWidth = 1;
      cx.stroke();
    }
  }
  function box(x, y, z, w, d, h, top, sx, sy, st) {
    poly(
      [
        [x + w, y, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x + w, y, z + h],
      ],
      sx,
      st,
    );
    poly(
      [
        [x, y + d, z],
        [x + w, y + d, z],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ],
      sy,
      st,
    );
    poly(
      [
        [x, y, z + h],
        [x + w, y, z + h],
        [x + w, y + d, z + h],
        [x, y + d, z + h],
      ],
      top,
      st,
    );
  }
  const ease = (v) => (v < 0 ? 0 : v > 1 ? 1 : v * v * (3 - 2 * v));
  function draw(t) {
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    poly(
      [
        [0, 0, 0],
        [RW, 0, 0],
        [RW, 0, RH],
        [0, 0, RH],
      ],
      "#e4e2d8",
      "#cbc9bd",
    );
    poly(
      [
        [0, 0, 0],
        [0, RD, 0],
        [0, RD, RH],
        [0, 0, RH],
      ],
      "#dad8cc",
      "#cbc9bd",
    );
    poly(
      [
        [0, 0, 0],
        [RW, 0, 0],
        [RW, RD, 0],
        [0, RD, 0],
      ],
      "#f6f5f0",
      "#cbc9bd",
    );
    cx.strokeStyle = "rgba(203,201,189,.7)";
    cx.lineWidth = 1;
    cx.beginPath();
    for (let x = 1; x < RW; x++) {
      const a = P(x, 0, 0),
        b = P(x, RD, 0);
      cx.moveTo(a[0], a[1]);
      cx.lineTo(b[0], b[1]);
    }
    for (let y = 1; y < RD; y++) {
      const a = P(0, y, 0),
        b = P(RW, y, 0);
      cx.moveTo(a[0], a[1]);
      cx.lineTo(b[0], b[1]);
    }
    cx.stroke();
    for (const y0 of [0.8, 3.2, 5.6])
      poly(
        [
          [0, y0, 2.35],
          [0, y0 + 1.9, 2.35],
          [0, y0 + 1.9, 2.85],
          [0, y0, 2.85],
        ],
        "#bcd3c4",
        "#9fb8aa",
      );
    poly(
      [
        [1, 0, 1.1],
        [4.6, 0, 1.1],
        [4.6, 0, 2.4],
        [1, 0, 2.4],
      ],
      "#ffffff",
      "#b9b7ab",
    );
    const tv = ease((t - 0.3) / 0.6);
    poly(
      [
        [5.4, 0, 1.15],
        [8.2, 0, 1.15],
        [8.2, 0, 2.6],
        [5.4, 0, 2.6],
      ],
      tv > 0 ? "rgba(31,107,76," + (0.25 + 0.65 * tv) + ")" : "#2a302c",
      "#1b201d",
    );
    if (tv > 0.5) {
      const a = P(6.8, 0, 1.95);
      cx.fillStyle = "rgba(246,245,240," + (tv - 0.5) * 2 + ")";
      cx.font = "700 " + Math.max(9, S * 0.2) + "px Hanken Grotesk,system-ui,sans-serif";
      cx.textAlign = "center";
      cx.fillText("Laboratorios", a[0], a[1]);
    }
    box(8.8, 0, 2.55, 1.6, 0.35, 0.38, "#ffffff", "#dcdad0", "#e9e7de", "#b9b7ab");
    const items = DESK.map((d) => ({ k: "d", d, o: d.x + d.y }))
      .concat([{ k: "p", o: PX + PY }])
      .sort((a, b) => a.o - b.o);
    for (const it of items) {
      if (it.k === "p") {
        person(t);
        continue;
      }
      const d = it.d,
        on = ease((t - 1 - d.k * 0.09) / 0.5);
      box(d.x - 0.42, d.y - 0.32, 0, 0.84, 0.6, 0.72, "#ffffff", "#cbc9bd", "#dcdad0", "#b9b7ab");
      box(d.x - 0.28, d.y - 0.26, 0.72, 0.56, 0.06, 0.4, "#1b201d", "#1b201d", "#2a302c", null);
      if (on > 0) {
        const g = 0.25 + 0.75 * on;
        poly(
          [
            [d.x - 0.25, d.y - 0.2, 0.76],
            [d.x + 0.25, d.y - 0.2, 0.76],
            [d.x + 0.25, d.y - 0.2, 1.08],
            [d.x - 0.25, d.y - 0.2, 1.08],
          ],
          "rgba(31,107,76," + g + ")",
        );
        if (on > 0.6) {
          cx.strokeStyle = "rgba(191,227,207,.9)";
          cx.lineWidth = 1;
          cx.beginPath();
          for (let l = 0; l < 3; l++) {
            const z = 1.02 - l * 0.08,
              len = 0.12 + 0.25 * ((Math.sin(t * 1.3 + d.k * 1.7 + l * 2) + 1) / 2);
            const a = P(d.x - 0.2, d.y - 0.2, z),
              b = P(d.x - 0.2 + len, d.y - 0.2, z);
            cx.moveTo(a[0], a[1]);
            cx.lineTo(b[0], b[1]);
          }
          cx.stroke();
        }
        const c = P(d.x, d.y, 0.72),
          gr = cx.createRadialGradient(c[0], c[1], 0, c[0], c[1], S * 0.55);
        gr.addColorStop(0, "rgba(127,224,168," + 0.28 * on + ")");
        gr.addColorStop(1, "rgba(127,224,168,0)");
        cx.fillStyle = gr;
        cx.fillRect(c[0] - S, c[1] - S, S * 2, S * 2);
      }
      box(d.x - 0.2, d.y + 0.38, 0.36, 0.4, 0.36, 0.06, "#8a908b", "#6f7571", "#7c827e", null);
      box(d.x - 0.03, d.y + 0.5, 0, 0.06, 0.06, 0.36, "#575d58", "#3a403c", "#474d49", null);
      box(d.x - 0.2, d.y + 0.72, 0.36, 0.4, 0.05, 0.42, "#8a908b", "#6f7571", "#7c827e", null);
    }
  }
  function person(t) {
    const x = PX,
      y = PY,
      k = 1.35,
      wave = Math.sin(t * 5) * 0.45,
      bob = Math.sin(t * 2) * 0.02 * k;
    const sh = P(x, y, 0);
    cx.fillStyle = "rgba(27,32,29,.15)";
    cx.beginPath();
    cx.ellipse(sh[0], sh[1], S * 0.4, S * 0.2, 0, 0, 7);
    cx.fill();
    box(x - 0.18 * k, y - 0.08 * k, 0, 0.14 * k, 0.16 * k, 0.8 * k, "#1b201d", "#1b201d", "#2a302c", null);
    box(x + 0.04 * k, y - 0.08 * k, 0, 0.14 * k, 0.16 * k, 0.8 * k, "#1b201d", "#1b201d", "#2a302c", null);
    box(x - 0.24 * k, y - 0.12 * k, 0.8 * k + bob, 0.48 * k, 0.26 * k, 0.7 * k, "#1f6b4c", "#1f6b4c", "#2a7d5a", null);
    const s0 = P(x - 0.22 * k, y + 0.02 * k, 1.42 * k + bob),
      e0 = P(x - 0.36 * k, y + 0.06 * k, 1.0 * k + bob);
    cx.strokeStyle = "#1f6b4c";
    cx.lineWidth = S * 0.11 * k;
    cx.lineCap = "round";
    cx.beginPath();
    cx.moveTo(s0[0], s0[1]);
    cx.lineTo(e0[0], e0[1]);
    cx.stroke();
    const s1 = P(x + 0.22 * k, y + 0.02 * k, 1.42 * k + bob),
      e1 = [s1[0] + Math.sin(0.6 + wave) * S * 0.5 * k, s1[1] - Math.cos(0.6 + wave) * S * 0.5 * k];
    cx.beginPath();
    cx.moveTo(s1[0], s1[1]);
    cx.lineTo(e1[0], e1[1]);
    cx.stroke();
    cx.fillStyle = "#1b201d";
    cx.beginPath();
    cx.arc(e1[0], e1[1], S * 0.07 * k, 0, 7);
    cx.fill();
    const h = P(x, y + 0.02 * k, 1.72 * k + bob);
    cx.beginPath();
    cx.arc(h[0], h[1], S * 0.2 * k, 0, 7);
    cx.fill();
    if (say) {
      say.style.left = h[0] + "px";
      say.style.top = h[1] - S * 0.22 * k + "px";
    }
  }
  function loop(now) {
    raf = 0;
    if (!t0) t0 = now;
    const t = (now - t0) / 1000;
    if (!W) layout();
    draw(t);
    if (say && !RM() && t - lastLine > 4.2) {
      lastLine = t;
      line = (line + 1) % LINES.length;
      say.classList.add("hide");
      clearTimeout(tid);
      tid = setTimeout(() => {
        say.textContent = LINES[line];
        say.classList.remove("hide");
      }, 380);
    }
    if (!RM() && vis && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function kick() {
    if (cx && !raf) raf = requestAnimationFrame(loop);
  }
  function replay() {
    t0 = 0;
    line = 0;
    lastLine = 0;
    clearTimeout(tid);
    if (say) {
      say.textContent = LINES[0];
      say.classList.remove("hide");
    }
    if (RM()) {
      t0 = performance.now() - 30000;
    }
    kick();
  }
  if (cx) {
    layout();
    if (RM()) t0 = performance.now() - 30000;
    stage.addEventListener("pointermove", (e) => {
      const r = stage.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5;
      my = (e.clientY - r.top) / r.height - 0.5;
      kick();
    });
    stage.addEventListener("pointerleave", () => {
      mx = my = 0;
      kick();
    });
    if (window.ResizeObserver)
      new ResizeObserver(() => {
        layout();
        kick();
      }).observe(cv);
    if (window.IntersectionObserver)
      new IntersectionObserver((es) => {
        vis = es[0].isIntersecting;
        if (vis && !raf) t0 = t0 || 0;
        kick();
      }).observe(cv);
    document.addEventListener("visibilitychange", kick);
    kick();
  }
  return { replay: cx ? replay : () => {}, kick };
})();
TOPO($("#lqtopo"), ["#1f6b4c", "#2f7a57", "#5a8a3a"], 1);
