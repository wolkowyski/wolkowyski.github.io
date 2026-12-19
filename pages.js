// Sobre mí, Proyectos y Contacto: el selector de variantes del boceto, el muro y la galería de proyectos, y el contacto.
(function () {
  const P = $("#vpick");
  if (!P) return;
  const key = P.dataset.key;
  let v = P.dataset.def;
  try { v = (new URLSearchParams(location.search).get("v") || "").toUpperCase() || localStorage.getItem(key) || v; } catch (e) { /* sin almacenamiento */ }
  if (!P.querySelector('[data-v="' + v + '"]')) v = P.dataset.def;
  function set(x, save) {
    document.body.dataset.v = x;
    P.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.v === x));
    if (save) try { localStorage.setItem(key, x); } catch (e) { /* solo esta visita */ }
    dispatchEvent(new Event("variant"));
  }
  P.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) set(b.dataset.v, true); });
  set(v);
})();

/* ================= PROYECTOS ================= */
(function () {
  const wall = $("#wall");
  if (!wall || typeof NODES === "undefined") return;
  const GL = { sy: "#db6659", be: "#6b8fff", un: "#a3c75c", fe: "#c285eb" };
  const ORIG = (p) => /^(Facultad|University)/.test(p.o) ? "fac" : /^FlyRank/.test(p.o) ? "fly" : "own";
  const en = window.I18N.lang === "en";
  /* una captura por proyecto, sacadas de sus README; Inventario tiene una clara y una oscura que siguen el tema */
  const SHOT = { competitor: "competitor-watch.webp", numa: en ? "numa-monitor-en.webp" : "numa-monitor-es.webp", ld: "light-designer.webp", cursada: "cursada.webp",
    squatgym: "squatgym.webp", vitales: "vitales.webp", idempotency: "idempotency.webp", inventario: ["inventario-claro.webp", "inventario-oscuro.webp"],
    openrgb: "openrgb.webp", hero: "hero.webp", kernelflow: "kernelflow.webp", bdsql: "bdsql.webp", listas: "listas.webp", ssl: "ssl.webp", conquista: "conquista.webp", aed: "aed.webp" };
  const img = (sh, alt) => Array.isArray(sh)
    ? '<img class="lt" src="../img/' + sh[0] + '" alt="' + alt + '" loading="lazy" decoding="async"><img class="dk" src="../img/' + sh[1] + '" alt="' + alt + '" loading="lazy" decoding="async">'
    : '<img src="../img/' + sh + '" alt="' + alt + '" loading="lazy" decoding="async">';
  /* en el muro van anchas las dos primeras de cada año, para que la grilla no quede como una lista */
  const WIDE = new Set(["competitor", "numa", "ssl"]);
  const list = ALL.slice().sort((a, b) => b.y - a.y || (SHOT[b.id] ? 1 : 0) - (SHOT[a.id] ? 1 : 0));
  const by = { fac: 0, fly: 0, own: 0 };
  for (const p of ALL) by[ORIG(p)]++;
  $("#pjcount").innerHTML = '<p>' + tf("{a} de la facultad, {b} de la pasantía y {c} propios.", { a: by.fac, b: by.fly, c: by.own }) + '</p>' +
    '<ul class="pjnodes">' + NODES.map((n) => '<li style="--c:' + C[n.id] + ';--g:' + GL[n.id] + '"><i aria-hidden="true"></i>' + esc(n.name) + ' <b>' + n.projects.length + '</b></li>').join("") + '</ul>';

  /* galería de la variante A: solo capturas reales; cada una abre el proyecto en el mapa */
  if ($("#gstrip")) $("#gstrip").innerHTML = ALL.filter((p) => SHOT[p.id]).map((p) =>
    '<figure class="gshot" style="--c:' + C[p.node.id] + '"><a href="#p-' + p.id + '">' + img(SHOT[p.id], esc(tf("Captura de {t}", { t: p.t }))) + '</a>' +
    '<figcaption><b>' + esc(p.t) + '</b><span>' + esc(p.node.name) + '</span></figcaption></figure>').join("");

  /* muro de la variante B */
  let fa = "all", fo = "all";
  const OL = { all: t("Todos"), fac: t("Facultad"), fly: t("Pasantía"), own: t("Propios") };
  $("#wf").innerHTML = '<button type="button" data-fa="all" aria-pressed="true">' + t("Todas las áreas") + '</button>' +
    NODES.map((n) => '<button type="button" data-fa="' + n.id + '" aria-pressed="false" style="--c:' + C[n.id] + ';--g:' + GL[n.id] + '"><i aria-hidden="true"></i>' + esc(n.short) + '</button>').join("");
  $("#wo").innerHTML = Object.keys(OL).map((k) => '<button type="button" data-fo="' + k + '" aria-pressed="' + (k === "all") + '">' + esc(OL[k]) + '</button>').join("");
  const card = (p) => {
    const sh = SHOT[p.id];
    const vis = sh ? '<a class="wv shot" href="' + esc(p.l[0][1]) + '" tabindex="-1" aria-hidden="true">' + img(sh, "") + '</a>'
      : '<div class="wv num" aria-hidden="true"><b>' + esc(p.n) + '</b><span>' + esc(p.u) + '</span></div>';
    return '<article class="wc' + (sh && WIDE.has(p.id) ? " wide" : "") + '" id="w-' + p.id + '" data-n="' + p.node.id + '" data-o="' + ORIG(p) + '" style="--c:' + C[p.node.id] + ';--g:' + GL[p.node.id] + '">' + vis +
      '<div class="wb"><p class="wm"><span>' + esc(p.node.short) + '</span><span>' + esc(p.o) + '</span><span>' + esc(p.y) + '</span></p>' +
      '<h3>' + ico(p.id) + '<span>' + esc(p.t) + '</span></h3>' + (sh ? '<p class="wk"><b>' + esc(p.n) + '</b> ' + esc(p.u) + '</p>' : "") +
      '<p class="wx">' + esc(p.x) + '</p>' +
      (p.r ? '<details class="wr"><summary>' + t("Qué hice yo") + '</summary><p>' + esc(p.r) + '</p></details>' : "") +
      '<ul class="wst">' + p.s.map((s) => '<li>' + esc(s) + '</li>').join("") + '</ul>' +
      '<p class="wl">' + p.l.map(([a, u]) => '<a href="' + esc(u) + '">' + esc(a) + '</a>').join("") + '</p></div></article>';
  };
  wall.innerHTML = list.map(card).join("");
  const cards = [...wall.children];
  function apply() {
    let n = 0;
    for (const c of cards) { const on = (fa === "all" || c.dataset.n === fa) && (fo === "all" || c.dataset.o === fo); c.hidden = !on; if (on) n++; }
    $("#wf").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.fa === fa));
    $("#wo").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.fo === fo));
    $("#wcount").textContent = n === 1 ? t("1 proyecto") : tf("{n} proyectos", { n });
  }
  $("#wf").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { fa = b.dataset.fa; vt(apply); } });
  $("#wo").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { fo = b.dataset.fo; vt(apply); } });
  apply();

  /* un enlace a #p-id (como los del recorrido) en el muro lleva a su tarjeta */
  function hit() {
    const m = /^#p-([a-z0-9-]+)$/.exec(location.hash);
    if (!m || document.body.dataset.v !== "B") return;
    const c = $("#w-" + m[1]);
    if (!c) return;
    fa = "all"; fo = "all"; apply();
    setTimeout(() => { goTo(c, 90); c.classList.remove("hit"); void c.offsetWidth; c.classList.add("hit"); }, 80);
  }
  addEventListener("hashchange", hit);
  addEventListener("variant", hit);
  if (location.hash) setTimeout(hit, 120);
})();

/* ================= CONTACTO ================= */
(function () {
  const box = $(".ctmain");
  if (!box) return;
  const MAIL = "braianwolkowyski2005@gmail.com", btn = $("#copyM"), st = $("#cstat");
  /* copiar el correo */
  async function copyText(s) {
    try { await navigator.clipboard.writeText(s); return true; } catch (_) { /* sigue abajo */ }
    const ta = document.createElement("textarea"); ta.value = s; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0;top:0;left:0";
    document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (_) { /* nada */ } ta.remove(); return ok;
  }
  let back = 0;
  btn.addEventListener("click", async () => {
    const ok = await copyText(MAIL); clearTimeout(back);
    if (ok) {
      btn.classList.add("ok"); btn.querySelector("span").textContent = t("Copiado"); st.textContent = t("Correo copiado. Pegalo donde quieras.");
      back = setTimeout(() => { btn.classList.remove("ok"); btn.querySelector("span").textContent = t("Copiar correo"); st.textContent = ""; }, 2600);
    } else {
      st.textContent = t("No pude copiarlo. Tocá el correo para abrir tu programa de mail, o seleccionalo y copialo.");
      const r = document.createRange(); r.selectNodeContents($("#mailA")); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
    }
  });

  /* la hora en Resistencia y el sol (o la luna) sobre el arco del día */
  const lt = $("#ltime"), day = $("#ctday"), sun = $("#ctsun");
  const fmt = new Intl.DateTimeFormat(window.I18N.lang === "es" ? "es-AR" : "en-US", { timeZone: "America/Buenos_Aires", hour: "2-digit", minute: "2-digit", hour12: false });
  function tick() {
    const s = fmt.format(new Date()); lt.textContent = s;
    const [h, m] = s.split(":").map(Number), x = (h % 24) + m / 60;
    let cx, cy, night = x < 6 || x >= 20;
    if (!night) { const f = Math.PI * (1 - (x - 6) / 14); cx = 160 + 130 * Math.cos(f); cy = 100 - 86 * Math.sin(f); }
    else { const u = ((x - 20 + 24) % 24) / 10, f = Math.PI * u; cx = 160 + 130 * Math.cos(f); cy = 100 + 30 * Math.sin(f); }
    sun.setAttribute("cx", cx.toFixed(1)); sun.setAttribute("cy", cy.toFixed(1)); day.classList.toggle("night", night);
  }
  tick(); setInterval(tick, 30000);

  /* variante B: los cuatro canales cuelgan del centro con líneas que se mueven como en la portada */
  const fig = $(".ctnet"), svg = $("#ctsvg"), lis = [...box.querySelectorAll(".ctch li")];
  let raf = 0, t0 = 0, geo = null;
  function measure() {
    if (document.body.dataset.v !== "B") { geo = null; return; }
    const f = fig.getBoundingClientRect();
    if (!f.width) { geo = null; return; }
    svg.setAttribute("viewBox", "0 0 " + f.width.toFixed(0) + " " + f.height.toFixed(0));
    const O = [f.width / 2, f.height / 2];
    geo = { O, P: lis.map((li) => { const r = li.getBoundingClientRect(); const cx = r.left + r.width / 2 - f.left, cy = r.top + r.height / 2 - f.top;
      return [cx + (O[0] - cx) * (r.width / 2 / Math.max(1, Math.abs(O[0] - cx))) * .9, cy + (O[1] - cy) * (r.height / 2 / Math.max(1, Math.abs(O[1] - cy))) * .9]; }) };
    svg.innerHTML = geo.P.map((_, i) => '<path class="ln" style="--g:' + getComputedStyle(lis[i]).getPropertyValue("--g") + '"/>').join("") +
      '<circle class="hub" cx="' + O[0] + '" cy="' + O[1] + '" r="34"/><text class="hubt" x="' + O[0] + '" y="' + (O[1] + 7) + '" text-anchor="middle">BW</text>';
    draw(0);
  }
  function draw(s) {
    if (!geo) return;
    const { O, P: Q } = geo, ps = svg.querySelectorAll("path");
    Q.forEach((q, i) => {
      const mx = (O[0] + q[0]) / 2, my = (O[1] + q[1]) / 2, dx = q[0] - O[0], dy = q[1] - O[1], L = Math.hypot(dx, dy) || 1, w = Math.sin(s * .45 + i * 1.7) * .1 * L;
      ps[i].setAttribute("d", "M" + O[0] + " " + O[1] + " Q" + (mx - dy / L * w).toFixed(1) + " " + (my + dx / L * w).toFixed(1) + " " + q[0].toFixed(1) + " " + q[1].toFixed(1));
    });
  }
  function loop(now) { raf = 0; if (!geo || RM() || document.hidden) return; if (!t0) t0 = now; draw((now - t0) / 1000); raf = requestAnimationFrame(loop); }
  function start() { measure(); if (geo && !RM() && !raf) raf = requestAnimationFrame(loop); }
  addEventListener("variant", () => requestAnimationFrame(start));
  addEventListener("resize", start);
  document.addEventListener("visibilitychange", start);
  if (document.fonts) document.fonts.ready.then(start);
  start();
})();
