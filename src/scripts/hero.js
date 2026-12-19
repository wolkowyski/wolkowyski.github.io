import { $, escapeHtml, prefersReducedMotion, reducedMotionQuery, smoothstep, goTo } from "./core.js";
import { t, tf } from "./i18n.js";
import { AREAS, projectIcon } from "./projects-data.js";
import { showMap, isMapView, openProject, projectsView } from "./projects-map.js";

/* The home page hero: the four nodes drawn by a shader, and the tour from node to node while scrolling. */
function initHero() {
  /* ================= HERO SHADER ================= */
  const hero = $("#hero"),
    canvas = $("#gl"),
    stage = $("#stage"),
    labsBox = $("#nlabs"),
    focusDots = $("#fdots");
  const AREAS_BY_SLOT = [...AREAS].sort((a, b) => a.heroSlot - b.heroSlot);
  labsBox.innerHTML = AREAS_BY_SLOT.map(
    (n) =>
      '<button type="button" class="nlab" data-n="' +
      n.id +
      '" data-gl="' +
      n.heroSlot +
      '" style="--c:' +
      n.color +
      '"><b>' +
      escapeHtml(n.shortName) +
      "</b><span>" +
      n.projects.length +
      "</span></button>",
  ).join("");
  focusDots.innerHTML = AREAS_BY_SLOT.map(
    (n) => '<span class="fdot" style="--g:' + n.glowColor + ";--k:" + n.color + '"></span>',
  ).join("");
  const TOUR = ["be", "sy", "un", "fe"],
    TOUR_STOPS = [-1, ...TOUR.map((id) => AREAS_BY_SLOT.findIndex((n) => n.id === id)), -2];
  const tourEl = $("#tour");
  tourEl.innerHTML =
    '<div class="tprog" aria-hidden="true">' +
    TOUR.map((id) => '<i style="--c:' + AREAS.find((n) => n.id === id).color + '"></i>').join("") +
    "</div>" +
    TOUR.map((id) => {
      const n = AREAS.find((x) => x.id === id);
      return (
        '<section class="tcard" style="--c:' +
        n.color +
        '" aria-label="' +
        tf("Nodo {n}", { n: n.number }) +
        ", " +
        escapeHtml(n.name) +
        '" inert><span class="tno">' +
        tf("Nodo {n}", { n: n.number }) +
        "</span><h3>" +
        escapeHtml(n.name) +
        "</h3><p>" +
        escapeHtml(n.description) +
        "</p><ul>" +
        n.projects
          .map(
            (p) =>
              '<li><button type="button" data-tp="' +
              p.id +
              '">' +
              projectIcon(p.id) +
              "<b>" +
              escapeHtml(p.title) +
              "</b><small>" +
              escapeHtml(p.stat + " " + p.statLabel) +
              "</small></button></li>",
          )
          .join("") +
        '</ul><button type="button" class="tall" data-tn="' +
        id +
        '">' +
        tf("Ver los {n} en el mapa", { n: n.projects.length }) +
        "</button></section>"
      );
    }).join("") +
    '<a class="tskip" id="tskip" href="#proyectos">' +
    t("Saltar el recorrido") +
    '</a><p class="tend" id="tend">' +
    t("Abajo, los cuatro nodos con todo su detalle") +
    "</p>";
  const tourCards = [...tourEl.querySelectorAll(".tcard")],
    tourBars = [...tourEl.querySelectorAll(".tprog i")],
    skipLink = $("#tskip"),
    tourEnd = $("#tend");
  function goNode(id) {
    showMap();
    const nd = $("#n-" + id);
    goTo(nd, 8);
    nd.classList.remove("flash");
    void nd.offsetWidth;
    nd.classList.add("flash");
  }
  $("#howgo").addEventListener("click", () => openProject("squatgym"));
  {
    const hw = $("#como-trabajo");
    if (window.IntersectionObserver) {
      const io = new IntersectionObserver(
        (es) => {
          if (es.some((x) => x.isIntersecting)) {
            hw.classList.add("on");
            io.disconnect();
          }
        },
        { threshold: 0.25 },
      );
      io.observe(hw);
    } else hw.classList.add("on");
  }
  tourEl.addEventListener("click", (e) => {
    const p = e.target.closest("[data-tp]");
    if (p) {
      openProject(p.dataset.tp);
      return;
    }
    const a = e.target.closest("[data-tn]");
    if (a) goNode(a.dataset.tn);
  });
  const labEls = [...labsBox.children],
    dotEls = [...focusDots.children];
  labsBox.addEventListener("click", (e) => {
    const b = e.target.closest(".nlab");
    if (!b) return;
    goNode(b.dataset.n);
  });

  /* portada: Sistemas arriba a la izquierda, Backend arriba a la derecha, Facultad abajo a la derecha, Frontend abajo a la izquierda; al bajar, Sistemas y Backend se cruzan */
  const NODE_OFFSETS = [
    [-0.2, 0.15],
    [0.17, 0.21],
    [0.21, -0.14],
    [-0.14, -0.19],
  ];
  /* enlaces de la portada: Backend y Frontend se unen al bajar */
  const linkWeights = (pr) => [1, 1 - pr, 1, 1 - pr, 1, pr];
  /* destino en el mapa: Sistemas arriba a la derecha, Backend arriba a la izquierda, Facultad abajo a la derecha, Frontend abajo a la izquierda */
  const MAP_TARGETS = [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];
  const FRAGMENT_SHADER = `#version 300 es
precision highp float;
uniform float t,boot,fidx,famt,day,zm,sp,gk;uniform vec2 res,mouse;uniform vec2 nd[4];uniform float lw[6];
out vec4 o;
vec3 C(int i){if(i==0)return vec3(.86,.40,.35);if(i==1)return vec3(.42,.56,1.);if(i==2)return vec3(.64,.78,.36);return vec3(.76,.52,.92);}
vec3 K(int i){if(i==0)return vec3(.55,.23,.18);if(i==1)return vec3(.18,.31,.66);if(i==2)return vec3(.36,.42,.13);return vec3(.42,.23,.54);}
const vec3 P=vec3(.925,.922,.894);
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),u.x),mix(h2(i+vec2(0,1)),h2(i+1.),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
float seg(vec2 p,vec2 a,vec2 b,out float h){vec2 pa=p-a,ba=b-a;h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}
float fo(int i){return mix(1.,float(i)==fidx?1.9:.38,famt);}
void main(){
 vec2 uv=gl_FragCoord.xy/res;float asp=res.x/res.y;
 vec2 p=(gl_FragCoord.xy-.5*res)/res.y;
 float hm=step(0.,mouse.x);vec2 m=(mouse-.5*res)/res.y;
 float bt=min(boot,1.);
 vec2 q=p*1.5;vec2 tm=(m-p)*hm;q+=tm*.35*exp(-length(tm)*3.);
 vec2 w=vec2(fbm(q+vec2(0,t*.035)),fbm(q+vec2(5.2,-t*.03)));
 float f=fbm(q+1.8*w);
 vec3 c=vec3(.055,.075,.068)+mix(C(1),C(3),w.x)*.075*smoothstep(.35,.85,f)*bt;
 vec3 d=(P-vec3(.80,.83,.78))*.22*smoothstep(.3,.9,f);
 ivec2 L[6]=ivec2[6](ivec2(0,1),ivec2(1,2),ivec2(2,3),ivec2(3,0),ivec2(0,2),ivec2(1,3));
 for(int k=0;k<6;k++){if(lw[k]<.01)continue;int a=L[k].x,b=L[k].y;float h;float dd=seg(p,nd[a],nd[b],h)/zm;
  float rev=clamp(boot*1.7-float(k)*.14,0.,1.);float vis=(1.-smoothstep(rev-.05,rev,h))*lw[k];
  float lf=max(fo(a),fo(b));
  float line=.0011/(dd+.0028);float head=fract(t*.12+float(k)*.37);
  float pu=exp(-pow((h-head)*16.,2.))*.0045/(dd+.004)*smoothstep(1.,1.2,boot);
  float wgt=(line*.55+pu)*vis*lf;
  c+=mix(C(a),C(b),h)*wgt;
  d+=(P-mix(K(a),K(b),h))*min(wgt*1.5,1.);}
 float nr=9.;vec3 nk=vec3(.32,.34,.32),nc=vec3(.5,.55,.52);
 for(int i=0;i<4;i++){float r=length(p-nd[i])/zm;if(r<nr){nr=r;nk=K(i);nc=C(i);}
  float ig=smoothstep(.4+.14*float(i),.62+.14*float(i),boot);
  float br=.85+.15*sin(t*.9+float(i)*1.7);
  float core=exp(-r*r*2200.)*1.3,halo=.010/(r+.018)*.55*br;
  c+=C(i)*(core+halo)*ig*fo(i);
  d+=(P-K(i))*min(min(core,1.)+halo*.55,1.)*ig*fo(i);}
 float wide=smoothstep(.9,1.3,asp);
 float scrim=mix(smoothstep(.25,.95,uv.y),smoothstep(.62,0.,uv.x),wide);
 vec3 night=c*(1.-.6*scrim*(1.-sp));
 night=1.-exp(-night*1.25);
 night*=1.-.35*pow(length(uv-.5)*1.3,2.5);
 float g=fract(f*7.-t*.015);float iso=1.-smoothstep(0.,.08,min(g,1.-g));
 vec2 gq=abs(fract(p*9.+.5)-.5);float grid=1.-smoothstep(0.,.02,min(gq.x,gq.y));
 float near=1.-smoothstep(.1,.7,nr);
 night+=mix(vec3(.34,.40,.37),nc,.45+.55*near)*(iso*(.10+.16*near)+grid*.045)*bt*sp*(1.-day);
 d+=(P-mix(vec3(.30,.33,.31),nk,.55+.45*near))*(iso*(.07+.11*near)+grid*.035)*bt;
 vec3 paper=max(P-d,vec3(.06));
 paper=mix(paper,P,.45*scrim*(1.-day));
 paper*=1.-.06*pow(length(uv-.5)*1.3,2.5);
 vec3 col=mix(night,paper,day);
 col+=(h2(gl_FragCoord.xy+gk)-.5)*mix(.03,.018,day);
 o=vec4(col,1);}`;
  addEventListener("themechange", () => dispatchEvent(new Event("scroll")));
  const state = {
    t: 0,
    last: 0,
    raf: 0,
    boot: 0,
    on: true,
    ptr: null,
    lean: null,
    fT: -1,
    fIdx: -1,
    fAmt: 0,
    day: 0,
    sp: 0,
    prog: 0,
    tour: 0,
  };
  let gl = null,
    webglReady = false,
    uniforms = {};
  const useGL = () => webglReady;
  function nodePos(i, asp, time, m, pr) {
    const wide = smoothstep(0.9, 1.3, asp),
      cx = wide * 0.27 * asp,
      cy = -0.14 * (1 - wide),
      s = 0.56 + 0.44 * wide,
      k = 1 - pr;
    let x = cx + NODE_OFFSETS[i][0] * s + 0.022 * Math.sin(time * 0.31 + i * 1.9) * k,
      y = cy + NODE_OFFSETS[i][1] * s + 0.022 * Math.cos(time * 0.27 + i * 2.7) * k;
    if (m) {
      x += (m[0] - x) * 0.07 * k;
      y += (m[1] - y) * 0.07 * k;
    }
    const e = pr * pr * (3 - 2 * pr),
      tx = MAP_TARGETS[i][0] * 0.25 * asp,
      ty = MAP_TARGETS[i][1] * (asp < 1 ? 0.16 : 0.2) - (asp < 1 ? 0.02 : 0);
    return [x + (tx - x) * e, y + (ty - y) * e];
  }
  function initGL() {
    gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
    if (!gl) throw "sin WebGL2";
    const mk = (ty, src) => {
      const s = gl.createShader(ty);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s);
      return s;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}"));
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw gl.getProgramInfoLog(pr);
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["t", "boot", "fidx", "famt", "day", "zm", "sp", "gk", "res", "mouse", "nd", "lw"])
      uniforms[n] = gl.getUniformLocation(pr, n);
  }
  function resize() {
    const r = Math.min(devicePixelRatio || 1, 1.5) * 0.5;
    const w = Math.max(1, Math.round(canvas.clientWidth * r)),
      h = Math.max(1, Math.round(canvas.clientHeight * r));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }
  /* textos visibles de la portada (nombre, firma y tarjeta del recorrido): ninguna etiqueta de nodo se dibuja encima */
  function textZones() {
    const o = hero.getBoundingClientRect(),
      z = [];
    const add = (el, op) => {
      if (!el || op < 0.05) return;
      const r = el.getBoundingClientRect();
      if (r.width) z.push({ l: r.left - o.left, t: r.top - o.top, r: r.right - o.left, b: r.bottom - o.top, op });
    };
    add(heroText, +getComputedStyle(heroText).opacity);
    if (heroSignature) add(heroSignature, +getComputedStyle(heroSignature).opacity);
    for (const c of tourCards) add(c, +(c.style.getPropertyValue("--o") || 0));
    return z;
  }
  /* parte de la etiqueta tapada por un texto visible, de 0 a 1: la etiqueta se apaga en la misma medida */
  const box = (X, Y, w, h, s, op) => ({ l: X - (w * s) / 2, r: X + (w * s) / 2, t: Y, b: Y + h * s, op });
  function covered(X, Y, w, h, s, zones) {
    const W2 = (w * s) / 2,
      left = X - W2,
      right = X + W2,
      top = Y,
      bottom = Y + h * s,
      area = Math.max(1, (right - left) * (bottom - top));
    let coverage = 0;
    for (const z of zones) {
      const ix = Math.max(0, Math.min(right, z.r) - Math.max(left, z.l)),
        iy = Math.max(0, Math.min(bottom, z.b) - Math.max(top, z.t));
      coverage = Math.max(coverage, Math.min(1, ((ix * iy) / area) * 3) * Math.min(1, z.op * 1.5));
    }
    return coverage;
  }
  /* recorrido: cada tramo del scroll lleva la cámara de una vista a la siguiente */
  function cameraAt(k, nd, asp) {
    const g = TOUR_STOPS[k];
    if (g === -1) return fitMap(1, asp);
    if (g === -2) return fitMap(1.3, asp);
    /* en pantallas anchas el nodo va al hueco entre el nombre y la tarjeta; si no hay hueco, abajo del centro */
    const side = heroTextBox.gx != null;
    return [
      nd[g][0],
      nd[g][1],
      asp < 1 ? 0 : side ? heroTextBox.gx : -0.25 * asp,
      asp < 1 ? 0.22 : side ? 0.03 : -0.31,
      asp < 1 ? 1.8 : 2.2,
    ];
  }
  /* vista de los 4 nodos: si la firma o la barra no dejan lugar, la cámara sube o achica el rectángulo para que nada tape un nodo ni su etiqueta */
  function fitMap(z0, asp) {
    const H = hero.clientHeight;
    if (!heroTextBox.sb) return [0, 0, 0, 0, z0];
    const half = asp < 1 ? 0.16 : 0.2,
      m0 = asp < 1 ? -0.02 : 0,
      lab = 20 + 34 * (z0 - 1) + 34 * (1.18 + (z0 - 1) * 0.12),
      top = heroTextBox.st,
      bot = heroTextBox.sb - lab,
      cy = (z) => H / 2 - m0 * z * H;
    if (cy(z0) - half * z0 * H >= top && cy(z0) + half * z0 * H <= bot) return [0, 0, 0, 0, z0];
    const z = Math.max(0.7, Math.min(z0, (bot - top) / (2 * half * H))),
      c = (top + bot) / 2;
    return [0, 0, 0, (H / 2 - c) / H - m0 * z, z];
  }
  function tourKey() {
    const n = TOUR_STOPS.length - 1,
      u = state.tour * n,
      r = Math.round(u);
    return { u, r, fa: state.tour > 0 && TOUR_STOPS[r] >= 0 ? 1 - smoothstep(0.2, 0.42, Math.abs(u - r)) : 0 };
  }
  function draw() {
    const W = hero.clientWidth,
      H = hero.clientHeight,
      asp = W / H,
      pr = state.prog;
    const m = state.lean ? [(state.lean[0] - W / 2) / H, (H / 2 - state.lean[1]) / H] : null;
    let nd = [0, 1, 2, 3].map((i) => nodePos(i, asp, state.t, m, pr)),
      z = 1;
    if (state.tour > 0 && !prefersReducedMotion()) {
      const n = TOUR_STOPS.length - 1,
        u = state.tour * n,
        i = Math.min(n - 1, Math.floor(u)),
        e = smoothstep(0.28, 0.72, u - i);
      const A = cameraAt(i, nd, asp),
        B = cameraAt(i + 1, nd, asp),
        L = (j) => A[j] + (B[j] - A[j]) * e;
      const cx = L(0),
        cy = L(1),
        sx = L(2),
        sy = L(3);
      z = L(4);
      nd = nd.map((q) => [(q[0] - cx) * z + sx, (q[1] - cy) * z + sy]);
    } else if (pr > 0) {
      const A = fitMap(1, asp),
        e = pr * pr * (3 - 2 * pr);
      z = 1 + (A[4] - 1) * e;
      const sy = A[3] * e;
      nd = nd.map((q) => [q[0] * z, q[1] * z + sy]);
    }
    const tk = tourKey(),
      fI = tk.fa > 0 ? TOUR_STOPS[tk.r] : state.fIdx,
      fA = tk.fa > 0 ? tk.fa : state.fAmt;
    const sc = 1 + 0.18 * pr + (z - 1) * 0.12;
    const off = 20 + 34 * (z - 1);
    const lift = W > 700;
    const zones = textZones(),
      placed = [];
    labEls.forEach((el, i) => {
      const on = tk.fa > 0.5 && i === fI;
      el.classList.toggle("tf", on);
      const nx = nd[i][0] * H + W / 2,
        ny = H / 2 - nd[i][1] * H,
        s1 = on ? Math.max(sc, 1.12) : sc;
      let X = nx,
        Y = ny + off,
        op = tk.fa > 0 && i !== fI ? 1 - tk.fa : 1;
      /* en pantallas anchas la etiqueta del nodo enfocado sube arriba del nombre */
      const a = lift && i === fI && tk.fa > 0 ? smoothstep(0, 1, tk.fa) : 0;
      if (a > 0) {
        const w = el.offsetWidth * s1,
          h = el.offsetHeight * s1,
          tx = heroTextBox.x + w / 2,
          ty = Math.max(84, heroTextBox.y - h - 16);
        /* la etiqueta no cruza por encima del texto: se apaga en el nodo y se prende en su lugar nuevo */
        if (a < 0.5) op = 1 - 2 * a;
        else {
          X = tx;
          Y = ty;
          op = 2 * a - 1;
        }
      }
      /* tampoco se pisan entre ellas cuando los nodos se cruzan: la que llega después se apaga */
      op *=
        1 -
        Math.max(
          covered(X, Y, el.offsetWidth, el.offsetHeight, s1, zones),
          covered(X, Y, el.offsetWidth, el.offsetHeight, s1, placed),
        );
      if (op > 0.05) placed.push(box(X, Y, el.offsetWidth, el.offsetHeight, s1, op));
      el.style.transform =
        "translate(" + X.toFixed(1) + "px," + Y.toFixed(1) + "px) translate(-50%,0) scale(" + s1 + ")";
      el.style.opacity = op < 0.999 ? Math.max(0, op).toFixed(3) : "";
    });
    if (!useGL()) {
      const bt = state.boot;
      dotEls.forEach((el, i) => {
        el.style.transform =
          "translate(" + (nd[i][0] * H + W / 2) + "px," + (H / 2 - nd[i][1] * H) + "px) scale(" + z + ")";
        el.style.opacity =
          smoothstep(0.4 + 0.14 * i, 0.62 + 0.14 * i, bt) * (tk.fa > 0 && i !== fI ? 1 - 0.6 * tk.fa : 1);
      });
      return;
    }
    resize();
    const k = canvas.width / W;
    gl.uniform1f(uniforms.t, state.t);
    gl.uniform1f(uniforms.boot, state.boot);
    gl.uniform1f(uniforms.fidx, fI);
    gl.uniform1f(uniforms.famt, fA);
    gl.uniform1f(uniforms.day, state.day);
    gl.uniform1f(uniforms.sp, state.sp);
    gl.uniform1f(uniforms.gk, prefersReducedMotion() ? 0 : ((state.t * 7) % 1) * 61);
    gl.uniform1f(uniforms.zm, z);
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform2f(
      uniforms.mouse,
      state.lean && pr < 0.5 ? state.lean[0] * k : -1,
      state.lean ? (H - state.lean[1]) * k : -1,
    );
    gl.uniform2fv(uniforms.nd, new Float32Array(nd.flat()));
    gl.uniform1fv(uniforms.lw, new Float32Array(linkWeights(pr)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(now) {
    const dt = state.last ? Math.min((now - state.last) / 1000, 0.1) : 0;
    state.last = now;
    state.t += dt;
    state.boot = Math.min(1.25, state.boot + dt / 1.8);
    if (state.ptr) {
      const a = 1 - Math.exp((-dt * Math.LN2) / 0.25);
      state.lean = state.lean
        ? [state.lean[0] + (state.ptr[0] - state.lean[0]) * a, state.lean[1] + (state.ptr[1] - state.lean[1]) * a]
        : state.ptr.slice();
    }
    state.fAmt += ((state.fT >= 0 ? 1 : 0) - state.fAmt) * (1 - Math.exp(-dt * 9));
    if (state.fT >= 0) state.fIdx = state.fT;
    draw();
    state.raf = requestAnimationFrame(tick);
  }
  function update() {
    const rm = prefersReducedMotion(),
      run = !rm && !document.hidden && state.on;
    if (run && !state.raf) {
      state.last = 0;
      state.raf = requestAnimationFrame(tick);
    } else if (!run && state.raf) {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
    if (rm) {
      state.t = 14;
      state.boot = 1.25;
      state.lean = null;
      state.fAmt = state.fT >= 0 ? 1 : 0;
      state.fIdx = state.fT;
    }
    if (!state.raf) draw();
  }
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  function tourUI() {
    const tk = tourKey(),
      on = state.tour > 0 && state.tour < 0.92;
    tourCards.forEach((c, j) => {
      const a = tk.r === j + 1 ? tk.fa : 0;
      c.style.setProperty("--o", a.toFixed(3));
      c.style.setProperty("--dy", ((1 - a) * 16 * (tk.u < j + 1 ? 1 : -1)).toFixed(1) + "px");
      c.toggleAttribute("inert", a < 0.5);
    });
    tourBars.forEach((b, j) => b.classList.toggle("on", state.tour > 0 && tk.u >= j + 0.6));
    tourEl.querySelector(".tprog").style.opacity = on ? 1 : 0;
    skipLink.style.opacity = on ? 1 : 0;
    skipLink.toggleAttribute("inert", !on);
    tourEnd.style.opacity = smoothstep(0.86, 0.97, state.tour).toFixed(3);
  }
  function onScroll() {
    const H = hero.offsetHeight,
      span = stage.offsetHeight - H,
      st = scrollY,
      ia = Math.min(span, 0.75 * H);
    state.prog = ia > 0 ? clamp01(st / ia) : 0;
    state.tour = span > ia ? clamp01((st - ia) / (span - ia)) : 0;
    state.sp = smoothstep(0.05, 0.8, state.prog);
    state.day = document.documentElement.dataset.theme === "dark" ? 0 : state.sp;
    hero.style.setProperty("--day", state.day.toFixed(3));
    hero.style.setProperty("--sp", state.sp.toFixed(3));
    {
      const u = state.tour * (TOUR_STOPS.length - 1),
        tf =
          smoothstep(0.35, 0.85, u) * (1 - smoothstep(TOUR_STOPS.length - 2 + 0.15, TOUR_STOPS.length - 2 + 0.65, u));
      hero.style.setProperty("--tf", tf.toFixed(3));
      /* el nombre oculto tampoco se puede tocar ni enfocar: misma cuenta que la opacidad del CSS */
      const eo = Math.max(1 - state.sp * 2.4, innerWidth > 700 ? (tf - 0.5) * 2.5 : 0);
      heroText.style.visibility = eo < 0.04 ? "hidden" : "";
    }
    tourUI();
    if (!state.raf) draw();
  }
  /* al llegar al mapa, el cuadrado se abre desde las esquinas y se encienden sus líneas */
  let grown = false;
  new IntersectionObserver(
    ([en]) => {
      if (!en.isIntersecting || grown || !isMapView() || prefersReducedMotion()) return;
      grown = true;
      const tp = projectsView.querySelector(".topo");
      if (!tp) return;
      tp.classList.remove("grow");
      void tp.offsetWidth;
      tp.classList.add("grow");
      setTimeout(() => {
        for (const l of projectsView.querySelectorAll(".lk")) {
          l.classList.remove("run");
          void l.offsetWidth;
          l.classList.add("run");
        }
      }, 800);
    },
    { threshold: 0.2 },
  ).observe($("#proyectos"));
  /* vista de los nodos: el nodo enfocado se ubica en el hueco entre el texto y la tarjeta, y su etiqueta sube arriba del nombre */
  const heroText = $(".htext"),
    heroTextBox = { x: 0, y: 0, gx: null, st: 0, sb: 0 },
    heroSignature = $(".hsig"),
    heroNav = $(".hnav");
  function measureHX() {
    if (!heroText) return;
    heroTextBox.x = heroText.offsetLeft;
    heroTextBox.y = hero.clientHeight * 0.46 - heroText.offsetHeight / 2;
    const W = hero.clientWidth,
      H = hero.clientHeight,
      R = heroText.offsetLeft + heroText.offsetWidth,
      cl = W - heroText.offsetLeft - Math.min(390, 0.4 * W);
    heroTextBox.gx = W > 700 && cl - R > 160 ? ((R + cl) / 2 - W / 2) / H : null;
    heroTextBox.sb = 0;
    if (heroSignature && getComputedStyle(heroSignature).display !== "none") {
      const top = heroSignature.offsetTop,
        bottom = top + heroSignature.offsetHeight,
        navBottom = heroNav.offsetTop + heroNav.offsetHeight;
      if (top > H / 2) {
        heroTextBox.st = Math.max(navBottom, 100) + 28;
        heroTextBox.sb = top - 16;
      } else {
        heroTextBox.st = Math.max(bottom, navBottom) + 28;
        heroTextBox.sb = H - 70;
      }
    }
  }
  measureHX();
  try {
    initGL();
    webglReady = true;
  } catch (err) {
    hero.classList.add("nogl");
    console.warn("Shader de muestra desactivado:", err);
  }
  /* si el teléfono le quita la GPU a la página, la portada sigue con los puntos de respaldo */
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    webglReady = false;
    hero.classList.add("nogl");
    draw();
  });
  canvas.addEventListener("webglcontextrestored", () => {
    try {
      initGL();
      webglReady = true;
      hero.classList.remove("nogl");
      draw();
    } catch (err) {}
  });
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    state.ptr = [e.clientX - r.left, e.clientY - r.top];
  });
  hero.addEventListener("pointerleave", () => {
    state.ptr = null;
  });
  const setFocus = (el, on) => {
    state.fT = on ? +el.dataset.gl : -1;
    if (!state.raf) update();
  };
  labsBox.addEventListener("pointerover", (e) => {
    const b = e.target.closest(".nlab");
    if (b) setFocus(b, true);
  });
  labsBox.addEventListener("pointerout", (e) => {
    const b = e.target.closest(".nlab");
    if (b) setFocus(b, false);
  });
  labsBox.addEventListener("focusin", (e) => {
    const b = e.target.closest(".nlab");
    if (b) setFocus(b, true);
  });
  labsBox.addEventListener("focusout", () => setFocus(null, false));
  addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", update);
  reducedMotionQuery.addEventListener("change", () => {
    update();
  });
  new IntersectionObserver(([en]) => {
    state.on = en.isIntersecting;
    update();
  }).observe(hero);
  if (document.fonts)
    document.fonts.ready.then(() => {
      measureHX();
      onScroll();
    });
  new ResizeObserver(() => {
    measureHX();
    onScroll();
  }).observe(hero);
  onScroll();
  update();
}
if ($("#hero")) initHero();
