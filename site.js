// Shared by the four pages: small helpers, the topographic background shader
// and the computer lab plans (the home page shows a small copy of the lab map).
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const t = (s) => window.I18N.t(s);
const RMQ = matchMedia("(prefers-reduced-motion: reduce)");
const RM = () => RMQ.matches;
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
// A transition started while another runs skips the first one, which rejects its promises.
const vt = (fn) => {
  if (!document.startViewTransition || RM()) return fn();
  const tr = document.startViewTransition(fn);
  for (const p of [tr.ready, tr.finished, tr.updateCallbackDone]) p.catch(() => {});
};
const docTop = (el) => el.getBoundingClientRect().top + scrollY;
const goTo = (el, offset = 0) => { if (el) scrollTo({ top: docTop(el) - offset, behavior: RM() ? "auto" : "smooth" }); };

/* Topographic lines in the colours given, slowly moving (used on FlyRank, Facultad and the lab page). */
/* Modo claro y oscuro: sigue al sistema hasta que la persona elige; la elección queda guardada. */
(function () {
  const R = document.documentElement, en = () => R.lang === "en";
  const SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><g class="su"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g><path class="mo" d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z"/></svg>';
  const btns = [];
  function apply(t, save) {
    R.dataset.theme = t;
    if (save) try { localStorage.setItem("theme", t); } catch (e) {}
    btns.forEach((b) => { b.setAttribute("aria-pressed", t === "dark"); b.setAttribute("aria-label", en() ? "Dark mode" : "Modo oscuro"); });
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t === "dark" ? "#121715" : "#ecebe4";
    dispatchEvent(new Event("themechange"));
  }
  document.querySelectorAll('[data-lang-switch]:not([data-lang-switch="long"])').forEach((l) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "thb"; b.innerHTML = SVG;
    b.addEventListener("click", () => apply(R.dataset.theme === "dark" ? "light" : "dark", true));
    l.after(b); btns.push(b);
  });
  const mq = matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", (e) => { let s = null; try { s = localStorage.getItem("theme"); } catch (x) {} if (!s) apply(e.matches ? "dark" : "light"); });
  apply(R.dataset.theme || (mq.matches ? "dark" : "light"));
})();

function TOPO(cv,hex,amp){
 if(!cv)return;let gl=null,U={},raf=0,vis=true,drawn=false;
 const FST=`#version 300 es
precision highp float;
uniform vec2 res;uniform float t,dp,amp;uniform vec3 K[3];out vec4 o;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),u.x),mix(h2(i+vec2(0,1)),h2(i+1.),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n2(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y)/dp;
 vec2 q=p*.0021+vec2(4.1,2.6);
 vec2 w=vec2(fbm(q+vec2(0,t*.035)),fbm(q+vec2(5.2,-t*.03)));
 float f=fbm(q+1.8*w);
 float g=fract(f*7.-t*.015),iso=1.-smoothstep(0.,.08,min(g,1.-g));
 vec2 gq=abs(fract(p/32.+.5)-.5);float gr=1.-smoothstep(0.,.03,min(gq.x,gq.y));
 vec3 c=mix(mix(K[0],K[1],smoothstep(.3,.7,w.x)),K[2],smoothstep(.35,.75,w.y));
 float a=(iso*.14+gr*.03)*amp;
 o=vec4(c*a,a);}`;
 try{gl=cv.getContext("webgl2",{premultipliedAlpha:true,antialias:false});}catch(e){gl=null;}
 if(!gl)return;
 try{const mk=(ty,src)=>{const sh=gl.createShader(ty);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(sh);return sh;};
  const pg=gl.createProgram();gl.attachShader(pg,mk(gl.VERTEX_SHADER,"#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));gl.attachShader(pg,mk(gl.FRAGMENT_SHADER,FST));gl.linkProgram(pg);
  if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw "link";gl.useProgram(pg);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(pg,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  for(const n of ["res","t","dp","amp","K"])U[n]=gl.getUniformLocation(pg,n);
  const setK=()=>{const dk=document.documentElement.dataset.theme==="dark";gl.uniform3fv(U.K,new Float32Array(hex.flatMap(h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return dk?.45+v*.55:v;}))));drawn=false;};setK();addEventListener("themechange",setK);gl.uniform1f(U.amp,amp);}catch(e){gl=null;return;}
 function size(){const r=cv.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*d));cv.height=Math.max(1,Math.round(r.height*d));gl.uniform1f(U.dp,d);drawn=false;}
 function loop(now){raf=0;const rm=RM();
  if(!rm||!drawn){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.uniform2f(U.res,cv.width,cv.height);gl.uniform1f(U.t,rm?40:now/1000);gl.drawArrays(gl.TRIANGLES,0,3);drawn=rm;}
  if(vis&&!document.hidden)raf=requestAnimationFrame(loop);}
 const kick=()=>{if(!raf&&vis&&!document.hidden)raf=requestAnimationFrame(loop);};
 size();
 if(window.ResizeObserver)new ResizeObserver(()=>{size();kick();}).observe(cv);
 if(window.IntersectionObserver)new IntersectionObserver(es=>{vis=es.some(x=>x.isIntersecting);kick();}).observe(cv);
 document.addEventListener("visibilitychange",kick);kick();
}

/* ================= LABORATORIO: the rooms and their plans ================= */
const LABS=[
 {id:"12",name:"Lab 1-2",b:[641,394,584,423],rows:["XX XXX XXX XX","XX XXX XXX XX","XX XXX XXX XX","   XXXmXXX   "]},
 {id:"3",name:"Lab 3",b:[941,0,284,299],rows:["XX","XX"," ","XX","XX","XX"]},
 {id:"4",name:"Lab 4",b:[1230,0,276,388],rows:["XX XXX","XX XXX","XX XXX","XX XXX","   X  "]},
 {id:"56",name:"Lab 5-6",b:[0,192,417,461],seq:true,rows:["XXXX XXX","XXXXX XX","=","XXXX XXX","XXXX XXX"]},
 {id:"vc",name:"Aula VC",b:[1230,394,276,423],rows:["X    ","XX XX","XX XX","XX XX","XX   "]}];
const LOTH=[[0,0,419,187],[0,658,206,159],[211,658,206,129],[641,0,291,299]];
LABS.forEach(r=>{r.n=r.rows.join("").split("X").length-1;});
const MAXC=Math.max(...LABS.map(r=>Math.max(...r.rows.map(q=>q.length))));
/* dibuja el mapa general: salas, otros espacios rayados y un punto por puesto */
function labSVG(uid,labels){
 let k=0;const pcs=LABS.map(r=>{
  const [x,y,w,h]=r.b,rows=r.rows,cols=Math.max(...rows.map(q=>q.length)),top=labels?h*.34:Math.max(h*.18,62);
  const cs=Math.min((w*.84)/cols,(h-top-h*.1)/rows.length),ox=x+(w-cs*cols)/2,oy=y+top+(h-top-h*.06-cs*rows.length)/2;
  return rows.map((q,ri)=>[...q].map((ch,ci)=>ch==="X"?'<rect class="pc" style="--k:'+(k++)+'" x="'+(ox+ci*cs+cs*.14).toFixed(1)+'" y="'+(oy+ri*cs+cs*.14).toFixed(1)+'" width="'+(cs*.72).toFixed(1)+'" height="'+(cs*.72).toFixed(1)+'" rx="'+(cs*.12).toFixed(1)+'"/>':"").join("")).join("");}).join("");
 return '<svg class="lqsvg" viewBox="0 0 1506 817" aria-hidden="true"><defs><pattern id="'+uid+'" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="14" height="14" style="fill:var(--c-bg)"/><line x1="0" y1="0" x2="0" y2="14" style="stroke:var(--c-rule)" stroke-width="3"/></pattern></defs>'+
  LOTH.map(o=>'<rect class="ot" style="fill:url(#'+uid+')" x="'+o[0]+'" y="'+o[1]+'" width="'+o[2]+'" height="'+o[3]+'" rx="6"/>').join("")+
  '<path class="hall" d="M530 10V807"/>'+LABS.map(r=>'<rect class="rm" x="'+(r.b[0]+2)+'" y="'+(r.b[1]+2)+'" width="'+(r.b[2]-4)+'" height="'+(r.b[3]-4)+'" rx="6"/>'+(labels?'':'<text x="'+(r.b[0]+18)+'" y="'+(r.b[1]+44)+'">'+esc(t(r.name))+'</text>')).join("")+pcs+'</svg>';}

/* Project previews: real screenshots, and a drawing where there is no screenshot (KernelFlow). */
const shot=(k,alt)=>'<div class="pv shot-pv shot-'+k+'" role="img" aria-label="'+esc(alt)+'"></div>';
const pv={
 numa:shot("numa-"+(I18N.lang==="en"?"en":"es"),t("Captura real de Monitor NUMA: el resumen con la RAM y la CPU de cada nodo, y el nodo 1 de solo memoria.")),
 tab:shot("tab",t("Captura real de la documentación Swagger de CompetitorWatch API.")),
 cal:shot("cal",t("Captura real de Cursada: la semana de estudio armada con las materias de ejemplo.")),
 ld:shot("ld",t("Captura real de Light designer: la escena Warm Reading lista, con la tira encendida en ámbar.")),
 gan:'<div class="pv pv-gan">'+[[0,22],[22,18],[40,34],[74,20]].map((b,i)=>'<div><span>P'+(i+1)+'</span><p style="--a:'+b[0]+'%;--w:'+b[1]+'%"></p></div>').join("")+'<small>'+t("Esquema de cómo se reparte la CPU entre procesos")+'</small></div>'
};

/* t() with {name} placeholders: tf("Ver los {n} en el mapa", { n: 5 }) */
const tf = (s, v) => t(s).replace(/\{(\w+)\}/g, (_, k) => v[k]);
const fmtDate = (d, long) => {
  const [y, m, dd] = d.split("-").map(Number);
  return new Intl.DateTimeFormat(window.I18N.lang === "es" ? "es-AR" : "en-US", { day: "numeric", month: long ? "long" : "short", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, dd));
};

/* Entradas al bajar: títulos, textos e ítems de cada página aparecen una sola vez, al entrar en pantalla.
   Lo que ya se ve al cargar no se toca, y con movimiento reducido no corre. */
function REVEAL() {
  if (RM() || !window.IntersectionObserver) return;
  const own = "#pview, .tour, .hero, .cmpmap, .eduyrs, .edumk, nav, footer";
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) {
      const el = e.target;
      io.unobserve(el);
      if (el.hasAttribute("data-enter")) { el.classList.add("go"); void el.offsetWidth; el.classList.remove("pre"); continue; }
      el.classList.add("rvon");
      void el.offsetWidth;
      el.classList.remove("rvp");
      const done = () => { el.classList.remove("rv", "rvh", "rvon"); el.removeEventListener("transitionend", end); };
      const end = (ev) => { if (ev.target === el) done(); };
      el.addEventListener("transitionend", end);
      setTimeout(done, 2600);
    }
  }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
  const below = (el) => el.getBoundingClientRect().top > innerHeight;
  const add = (el, i, cls) => {
    if (el.closest(own) || !below(el)) return;
    el.classList.add(cls, "rvp");
    el.style.setProperty("--ri", Math.min(i, 7));
    io.observe(el);
  };
  document.querySelectorAll("main h2, .close h2").forEach((el) => add(el, 0, "rvh"));
  document.querySelectorAll("main :is(h2,h3) + p, main h2 + div > p, .close .clede").forEach((el) => add(el, 1, "rv"));
  document.querySelectorAll("main :is(ul,ol)").forEach((l) => {
    const items = [...l.children].filter((c) => c.tagName === "LI");
    if (items.length > 40) return;
    items.forEach((li, i) => add(li, i, "rv"));
  });
  document.querySelectorAll("main :is(.fold, .go, .facgo, #howgo, .labx svg, .mail, .cfacts)").forEach((el, i) => add(el, el.classList.contains("fold") ? i : 2, "rv"));
  document.querySelectorAll("[data-enter]").forEach((el) => { if (below(el)) { el.classList.add("pre"); io.observe(el); } });
}
document.addEventListener("DOMContentLoaded", REVEAL);

/* Entre páginas: el enlace del área crece y se vuelve el encabezado de la página nueva (View Transitions entre documentos). */
(function () {
  const AREA = /\/(flyrank|facultad|laboratorio)\/(index\.html)?([?#].*)?$/;
  let clicked = null;
  document.addEventListener("click", (e) => { const a = e.target.closest && e.target.closest("a[href]"); if (a) clicked = a; }, true);
  addEventListener("pageswap", (e) => {
    const url = e.activation && e.activation.entry && e.activation.entry.url;
    if (!e.viewTransition || !url || !AREA.test(new URL(url).pathname)) return;
    const head = document.querySelector("[data-area-head]");
    if (head) return;
    if (clicked && clicked.isConnected && new URL(clicked.href).pathname === new URL(url).pathname) clicked.style.viewTransitionName = "area";
  });
  addEventListener("pagereveal", (e) => {
    if (!e.viewTransition || document.querySelector("[data-area-head]")) return;
    const nav = window.navigation, from = nav && nav.activation && nav.activation.from && nav.activation.from.url;
    const m = from && new URL(from).pathname.match(AREA);
    if (!m) return;
    const a = [...document.querySelectorAll('a[href^="' + m[1] + '/"]')].find((x) => { const r = x.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width; });
    if (!a) return;
    a.style.viewTransitionName = "area";
    e.viewTransition.finished.finally(() => { a.style.viewTransitionName = ""; });
  });
  addEventListener("pageshow", () => { document.querySelectorAll("a[style*=view-transition-name]").forEach((a) => { a.style.viewTransitionName = ""; }); });
})();
