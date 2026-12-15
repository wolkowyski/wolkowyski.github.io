/* ================= DATA ================= */
const C={be:"#2f4fa8",sy:"#8c3a2e",un:"#5d6b22",fe:"#6b3a8a"};
/* corriente viva entre nodos: aurora de colores detrás y hebras con luces que viajan por los huecos */
const TFX=(function(){
 let topo=null,cv=null,cx=null,gl=null,pg=null,U={},raf=0,vis=true,W=0,H=0,dpr=1;const PAD=28,IDS=["be","sy","un","fe"];
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const RGB={};for(const k in C)RGB[k]=rgb(C[k]);
 const col=(k,a)=>"rgba("+RGB[k].join(",")+","+a+")";
 const FSM=`#version 300 es
precision highp float;
uniform vec2 res;uniform float t,dp;uniform vec4 R[4];uniform vec3 K[4];out vec4 o;
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h1(i),h1(i+vec2(1.,0.)),u.x),mix(h1(i+vec2(0.,1.)),h1(i+1.),u.x),u.y);}
float fbm(vec2 p){return .6*vn(p)+.3*vn(p*2.1+3.1)+.1*vn(p*4.3+7.7);}
float bx(vec2 p,vec4 r){vec2 c=r.xy+r.zw*.5,q=abs(p-c)-r.zw*.5;return length(max(q,0.))+min(max(q.x,q.y),0.);}
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
 float f=0.,w=0.;vec3 c=vec3(0.);
 for(int i=0;i<4;i++){
  float d=max(bx(p,R[i]),0.)/dp;
  float e=exp(-d/90.);f+=e;c+=K[i]*e;w+=e;}
 c/=max(w,1e-4);
 vec2 q=p/dp*.0032;
 float n=fbm(q+vec2(t*.046,-t*.032)+.35*vec2(fbm(q*1.7-t*.027),fbm(q*1.7+5.2+t*.023)));
 float v=n*4.2+f*.25-t*.009,fw=fwidth(v);
 float l=1.-smoothstep(0.,1.,abs(fract(v)-.5)/max(fw*3.2,1e-4));
 float near=smoothstep(.05,.7,f);
 vec2 gd=(.5-abs(fract(p/dp/34.)-.5))*34.;float g=1.-smoothstep(0.,1.,min(gd.x,gd.y));
 float a=l*(.05+.11*near)+f*.035+g*.018;
 o=vec4(c*a,a);}`;
 function size(){if(!cv)return;const r=cv.getBoundingClientRect();dpr=Math.min(2,window.devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.max(1,Math.round(W*dpr));cv.height=Math.max(1,Math.round(H*dpr));}
 function rects(){const o=topo.getBoundingClientRect(),R={};for(const k of IDS){const n=topo.querySelector("#n-"+k);if(!n)return null;const b=n.getBoundingClientRect();R[k]={x:b.left-o.left+PAD,y:b.top-o.top+PAD,w:b.width,h:b.height};}return R;}
 function initGL(c){
  try{gl=c.getContext("webgl2",{premultipliedAlpha:true,antialias:false});}catch(e){gl=null;}
  if(!gl)return false;
  try{const mk=(ty,src)=>{const sh=gl.createShader(ty);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(sh);return sh;};
   pg=gl.createProgram();gl.attachShader(pg,mk(gl.VERTEX_SHADER,"#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));gl.attachShader(pg,mk(gl.FRAGMENT_SHADER,FSM));gl.linkProgram(pg);
   if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw "link";gl.useProgram(pg);
   const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   const a=gl.getAttribLocation(pg,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
   for(const n of ["res","t","dp","R","K"])U[n]=gl.getUniformLocation(pg,n);
   gl.uniform3fv(U.K,new Float32Array(IDS.flatMap(k=>RGB[k].map(v=>v/255))));return true;}catch(e){gl=null;return false;}}
 function draw(t){
  const R=rects();if(!R||!W)return;
  if(gl){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
   gl.uniform2f(U.res,cv.width,cv.height);gl.uniform1f(U.t,t/1000);gl.uniform1f(U.dp,dpr);
   gl.uniform4fv(U.R,new Float32Array(IDS.flatMap(k=>[R[k].x*dpr,R[k].y*dpr,R[k].w*dpr,R[k].h*dpr])));gl.drawArrays(gl.TRIANGLES,0,3);return;}
  if(!cx)return;cx.setTransform(dpr,0,0,dpr,0,0);cx.clearRect(0,0,W,H);
  let i=0;for(const k of IDS){const r=R[k],sz=Math.max(r.w,r.h);
   for(let j=0;j<2;j++){const ph=i*1.7+j*2.9,x=r.x+r.w/2+Math.cos(t*.00018+ph)*r.w*.34,y=r.y+r.h/2+Math.sin(t*.00023+ph*1.3)*r.h*.3;
    const g=cx.createRadialGradient(x,y,0,x,y,sz*(.55+.12*Math.sin(t*.0004+ph)));g.addColorStop(0,col(k,.2));g.addColorStop(1,col(k,0));cx.fillStyle=g;cx.fillRect(0,0,W,H);}
   i++;}
 }
 function loop(t){raf=0;if(!topo||!topo.isConnected)return;draw(t);if(!RM()&&vis&&!document.hidden)raf=requestAnimationFrame(loop);}
 function kick(){if(!raf&&topo&&topo.isConnected)raf=requestAnimationFrame(loop);}
 let ro=null,io=null;
 function attach(el){
  if(raf){cancelAnimationFrame(raf);raf=0;}if(gl){const x=gl.getExtension("WEBGL_lose_context");x&&x.loseContext();}topo=el;cv=el&&el.querySelector(".topofx");gl=null;cx=null;
  if(!cv){topo=null;return;}
  if(!initGL(cv))cx=cv.getContext?cv.getContext("2d"):null;
  if(gl){const me=cv;me.addEventListener("webglcontextlost",e=>{e.preventDefault();if(cv===me)gl=null;});}
  if(!gl&&!cx){topo=null;return;}
  el.classList.add("fx");size();
  if(window.ResizeObserver){ro&&ro.disconnect();ro=new ResizeObserver(()=>{size();kick();});ro.observe(el);}
  if(window.IntersectionObserver){io&&io.disconnect();io=new IntersectionObserver(es=>{vis=es[0].isIntersecting;kick();});io.observe(el);}
  kick();
 }
 document.addEventListener("visibilitychange",kick);
 return {attach,kick};
})();
const NODES=[
 {id:"be",no:0,gl:1,name:"Backend y datos",short:"Backend",projects:[
  {id:"competitor",big:"tab",n:"5 en 1",u:"API, base, auth, caché y scraping",t:"CompetitorWatch API",o:"FlyRank, proyecto final",y:"2026",fr:"c-competitor",x:"Ingiere el catálogo de un competidor, normaliza precios y stock y hace upsert en SQLite, con JWT firmados en las rutas que modifican datos.",s:["Python","FastAPI","SQLite","PyJWT","pytest"],l:[["Repositorio","https://github.com/wolkowyski/competitor-watch-api"]]},
  {id:"squatgym",n:"74 / 83",u:"requisitos implementados",t:"SquatGym Manager",tag:"salió de la facultad",o:"Facultad, implementado solo",y:"2026",x:"Un gimnasio con dos sucursales, del documento de requisitos al código: socios, cuotas, control de ingreso que bloquea a quien debe, clases, kiosco y máquinas. Una matriz de trazabilidad sigue cada uno de los 83 requisitos hasta el código y la prueba que lo cubre.",r:"Los requisitos y el diseño fueron en equipo. La app la implementé solo: backend, frontend, pruebas y despliegue.",s:["Python","FastAPI","PostgreSQL","React","Docker"],l:[["Repositorio","https://github.com/wolkowyski/squatgym-manager"]]},
  {id:"vitales",n:"20 pedidos",u:"a la vez por las últimas 10 unidades de stock",t:"EcoSys Vitales",tag:"salió de la facultad",o:"Facultad, implementado solo",y:"2026",x:"La especificación que escribimos en equipo para una residencia geriátrica, convertida en un sistema: fichas médicas versionadas con segunda aprobación, menús por dieta, stock con alertas, cuotas e informes, con roles y segundo factor. El stock se bloquea por fila mientras cambia: en una prueba, 20 consumos simultáneos se disputan las últimas 10 unidades, exactamente 10 salen bien y el stock nunca baja de cero. De sus 36 pruebas, 30 son de integración contra PostgreSQL real.",r:"Los requisitos fueron en equipo en 2024. El sistema lo implementé solo en 2026.",s:["Java 25","Spring Boot","PostgreSQL","React","Testcontainers"],l:[["Repositorio","https://github.com/wolkowyski/ecosys-vitales"]]},
  {id:"idempotency",n:"5 casos",u:"contra PostgreSQL real en CI",t:"Idempotencia y concurrencia",o:"Facultad, investigación",y:"2026",x:"Una API de reservas que acepta Idempotency-Key y repite la respuesta original ante reintentos, con bloqueos de fila para que dos clientes nunca reserven al mismo conductor.",r:"Escribí esta demo por mi cuenta para la investigación de mi grupo.",s:["Java 21","Spring Boot","PostgreSQL","Flyway"],l:[["Repositorio","https://github.com/wolkowyski/demo-idempotencia-concurrencia"]]},
  {id:"inventario",n:"PDF y CSV",u:"del catálogo completo, con altas, bajas y cambios",t:"Inventario Electromisiones",o:"Propio",y:"2026",x:"Extrae el catálogo de una tienda PrestaShop con peticiones concurrentes, lo compara con la corrida anterior y exporta un PDF con búsqueda y un CSV para Excel.",s:["Python","Tkinter","BeautifulSoup","fpdf2"],l:[["Repositorio","https://github.com/wolkowyski/inventario-electromisiones"],["Descargar","https://github.com/wolkowyski/inventario-electromisiones/releases/latest"]]}]},
 {id:"sy",no:1,gl:0,name:"Sistemas y hardware",short:"Sistemas",projects:[
  {id:"numa",big:"numa",n:"Windows y Linux",u:"incluidos los nodos que el Administrador de tareas no muestra",t:"Monitor NUMA",o:"Propio",y:"2026",x:"RAM y CPU por nodo NUMA en vivo, para responder una pregunta concreta: ¿la opción NUMA de mi BIOS hace algo? Historial, topología, grabación en CSV y dos idiomas.",s:["Rust","egui","Win32","Linux sysfs"],l:[["Repositorio","https://github.com/wolkowyski/numa-monitor"],["Descargar","https://github.com/wolkowyski/numa-monitor/releases/latest"]],rel:[["hero","Su dibujo de nodos es el que usa la portada"]]},
  {id:"openrgb",n:"BLE",u:"protocolo obtenido por ingeniería inversa",t:"Driver BLEDOM para OpenRGB",o:"Propio, fork",y:"2026",x:"Un driver Bluetooth LE nativo para tiras ELK-BLEDOM dentro de OpenRGB: color directo, efectos con velocidad y reconexión automática, probado con hardware real.",s:["C++","Qt 6","WinRT GATT"],l:[["Repositorio","https://github.com/wolkowyski/OpenRGB_Custom"]],rel:[["ld","Light designer genera los frames de este protocolo"]]}]},
 {id:"fe",no:3,gl:3,name:"Frontend",short:"Frontend",projects:[
  {id:"ld",big:"ld",n:"225 pruebas",u:"y Lighthouse móvil 100 en las cuatro categorías",t:"Light designer",o:"FlyRank, 7 entregas",y:"2026",fr:"c-ld",x:"Un chat que diseña escenas para tu tira LED y devuelve los frames exactos de su protocolo.",s:["Next.js","Vercel AI SDK","Zod"],l:[["Abrir la app","https://light-designer-rouge.vercel.app"]],rel:[["openrgb","Usa el protocolo del driver BLEDOM"]]},
  {id:"cursada",n:"0,457 a 0",u:"desplazamiento de diseño tras la auditoría",t:"Cursada",o:"FlyRank, proyecto final",y:"2026",fr:"c-cursada",x:"Lee los programas de cada materia con la IA que trae Chrome y arma una sola agenda de estudio del cuatrimestre.",s:["Next.js","Chrome built-in AI","Playwright"],l:[["Abrir la app","https://cursada-wolkowyski.vercel.app"]]},
  {id:"hero",n:"4 kB",u:"de script, WebGL2 sin librerías",t:"Hero con shader",o:"FlyRank, laboratorio",y:"2026",fr:"t:fe-shader",x:"El fragment shader que dibuja los cuatro nodos de este portafolio como luz. Es la portada de este sitio.",s:["GLSL","WebGL2","TypeScript"],l:[["Verlo solo","https://wolkowyski.github.io/flyrank-frontend-lab/hero/"],["Shader comentado","https://github.com/wolkowyski/flyrank-frontend-lab/blob/main/hero/hero.frag"]],rel:[["numa","Dibuja los nodos de Monitor NUMA"]]}]},
 {id:"un",no:2,gl:2,name:"Facultad",short:"Facultad",projects:[
  {id:"kernelflow",big:"gan",n:"800 lotes",u:"verificados contra un segundo simulador",t:"KernelFlow",o:"Facultad, equipo de 7",y:"2026",x:"Simula memoria con particiones variables y Best-Fit, y planificación SRTF apropiativa, paso a paso. Un segundo simulador, escrito aparte, lo verifica instante por instante.",r:"Participé, junto con el equipo, en el simulador, el segundo simulador que lo verifica, la interfaz, los ejecutables y el informe.",s:["Python","unittest","PyInstaller"],l:[["Repositorio","https://github.com/wolkowyski/KernelFlow-SO-Grupo15"]]},
  {id:"bdsql",n:"39 × 2",u:"ejercicios, en SQLite y PostgreSQL",t:"SQL y álgebra relacional",o:"Facultad, equipo de 6",y:"2026",x:"Los 39 ejercicios de SQL de la materia, cada uno comprobado en dos motores contra resultados calculados a mano, y el álgebra relacional en un evaluador propio.",r:"Participé en las consultas, el evaluador y los datos de prueba; después corregí cinco consultas y armé el repositorio.",s:["SQL","PostgreSQL","SQLite","pytest"],l:[["Repositorio","https://github.com/wolkowyski/bases-de-datos-sql"]]},
  {id:"listas",n:"3 listas",u:"simple, doble y circular, nodo por nodo",t:"Listas enlazadas, paso a paso",o:"Facultad, herramienta de estudio",y:"2023",x:"Ejecuta inserción y eliminación de a una línea de pseudocódigo, animando cada nodo y cada puntero, con la notación de la cátedra.",s:["JavaScript","SVG"],l:[["Probarlo","https://wolkowyski.github.io/listas-enlazadas-paso-a-paso/"],["Repositorio","https://github.com/wolkowyski/listas-enlazadas-paso-a-paso"]]},
  {id:"ssl",n:"LALR",u:"lexer, parser y traductor a HTML",t:"Lexer y parser de JSON",o:"Facultad, equipo de 4",y:"2025",x:"Tokeniza un formato JSON de equipos de trabajo, valida su gramática con un parser LALR y su significado contra un esquema, y lo traduce a HTML.",r:"Participé en el lexer, la gramática, la validación y la interfaz.",s:["Python","PLY","Tkinter"],l:[["Repositorio","https://github.com/wolkowyski/TPI-SSL-2025"]]},
  {id:"conquista",n:"16",u:"jugadores en duelos de preguntas",t:"La Conquista",o:"Facultad, equipo de 4",y:"2024",x:"Un juego de trivia por turnos donde 16 jugadores ganan territorio, modelado con objetos en Pharo.",r:"Participé en el modelo de objetos, los duelos y turnos, la interfaz y el paquete para Windows.",s:["Pharo","Smalltalk","Morphic"],l:[["Repositorio","https://github.com/wolkowyski/la-conquista-pharo"]]},
  {id:"aed",n:"391",u:"archivos, con C y Pascal compilados en CI",t:"Archivo de Algoritmos",o:"Facultad",y:"2023",x:"La guía de trabajos prácticos resuelta completa, parciales, finales y laboratorios en Pascal y C, revisados y comentados.",s:["Pseudocódigo","Pascal","C"],l:[["Repositorio","https://github.com/wolkowyski/algoritmos-y-estructuras-de-datos"]]}]}
];
/* English: the data above is written in Spanish and translated once here. */
if(window.I18N.lang!=="es")for(const n of NODES){n.name=t(n.name);n.short=t(n.short);
 for(const p of n.projects){for(const k of ["n","u","t","tag","o","x","r"])if(p[k])p[k]=t(p[k]);
  p.s=p.s.map(x=>x==="Pseudocódigo"?t(x):x);p.l=p.l.map(([a,b])=>[t(a),b]);if(p.rel)p.rel=p.rel.map(([a,b])=>[a,t(b)]);}}
const ICO={competitor:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.4"/><path d="M9.5 15.5l2-2 1.8 1.4 2.4-2.6"/>',squatgym:'<path d="M2 12h20"/><rect x="4" y="7" width="3" height="10" rx="1"/><rect x="17" y="7" width="3" height="10" rx="1"/><path d="M8.5 9v6M15.5 9v6"/>',vitales:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/><path d="M6.5 12.5h3l1.3-2.3 2 4.5 1.4-2.2h3.3"/>',idempotency:'<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20.2 3.8v4.4h-4.4"/><path d="M8.5 12.3l2.4 2.4 4.6-4.8"/>',inventario:'<path d="M3 7.5l9-4.5 9 4.5v9l-9 4.5-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/><path d="M7.5 5.2l9 4.5"/>',numa:'<rect x="5" y="5" width="14" height="14" rx="1.5"/><path d="M12 5v14"/><path d="M8.5 2v3M15.5 2v3M8.5 19v3M15.5 19v3M2 9h3M2 15h3M19 9h3M19 15h3"/>',openrgb:'<rect x="2" y="14" width="20" height="5.5" rx="1"/><circle cx="7" cy="16.75" r=".9"/><circle cx="12" cy="16.75" r=".9"/><circle cx="17" cy="16.75" r=".9"/><path d="M9.2 9.6a4 4 0 0 1 5.6 0M6.6 6.8a7.6 7.6 0 0 1 10.8 0"/>',ld:'<path d="M4 4.5h16v11.5H10.5L6 20v-4H4z"/><circle cx="12" cy="10.2" r="2.2"/><path d="M12 5.9v.9M12 13.6v.9M7.7 10.2h.9M15.4 10.2h.9"/>',cursada:'<rect x="3" y="5" width="18" height="16" rx="1.5"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M7 14h4M7 17.5h7"/><path d="M17 13.5v2.4M15.8 14.7h2.4"/>',hero:'<circle cx="7" cy="7" r="2.4"/><circle cx="17" cy="7" r="2.4"/><circle cx="7" cy="17" r="2.4"/><circle cx="17" cy="17" r="2.4"/><path d="M9.4 7h5.2M7 9.4v5.2M17 9.4v5.2M9.4 17h5.2"/>',kernelflow:'<rect x="3" y="4" width="8" height="4" rx=".5"/><rect x="9" y="10" width="7" height="4" rx=".5"/><rect x="14" y="16" width="7" height="4" rx=".5"/><path d="M3 21h18"/>',bdsql:'<ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13"/><path d="M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',listas:'<rect x="2" y="9" width="5" height="6" rx=".5"/><rect x="10" y="9" width="5" height="6" rx=".5"/><rect x="18" y="9" width="4" height="6" rx=".5"/><path d="M7 12h3M15 12h3"/><path d="M8.6 10.6L10 12l-1.4 1.4M16.6 10.6L18 12l-1.4 1.4"/>',ssl:'<path d="M8 4c-2 0-2 1.5-2 3v2c0 1.5-1 3-2 3 1 0 2 1.5 2 3v2c0 1.5 0 3 2 3M16 4c2 0 2 1.5 2 3v2c0 1.5 1 3 2 3-1 0-2 1.5-2 3v2c0 1.5 0 3-2 3"/><path d="M10 12h4"/>',conquista:'<path d="M5.5 21V3.5"/><path d="M5.5 4h12l-2.6 4 2.6 4h-12"/><path d="M3 21h9"/>',aed:'<rect x="8" y="2" width="8" height="4.5" rx="1"/><path d="M12 6.5V9"/><path d="M12 9l5 4-5 4-5-4z"/><path d="M12 17v4.5"/>'};
const ico=id=>ICO[id]?'<span class="pico" aria-hidden="true"><svg viewBox="0 0 24 24">'+ICO[id]+'</svg></span>':"";
const ALL=NODES.flatMap(n=>n.projects.map(p=>({...p,node:n})));
const byId=id=>ALL.find(p=>p.id===id);
const LINKS={be:["l1","v1"],sy:["l1","v2"],fe:["v1","l2"],un:["v2","l2"]};

/* ================= PROJECTS: map / focus / index ================= */
const pview=$("#pview"),vsw=$("#vsw");
let view="map",open=null,filt="all",last=null;
function tagHTML(p){return p.tag?'<span class="tag'+(p.tag==="de FlyRank"?" fr":"")+'">'+esc(p.tag)+'</span>':"";}
function cellHTML(p){
 const big=p.big&&p.big!=="none";
 return '<button type="button" class="cell'+(p.big?" big":"")+'" data-p="'+p.id+'"'+(p.id===last?' aria-current="true"':"")+'>'+(big?pv[p.big]:"")+
 '<span class="n">'+esc(p.n)+'</span><span class="u">'+esc(p.u)+'</span>'+tagHTML(p)+'<span class="t">'+ico(p.id)+'<span>'+esc(p.t)+'</span></span></button>';
}
function mapHTML(){
 return '<div class="topo"><canvas class="topofx" aria-hidden="true"></canvas>'+NODES.map((n,i)=>'<section class="node" id="n-'+n.id+'" style="grid-area:'+n.id+';--c:'+C[n.id]+'" aria-labelledby="nh-'+n.id+'"><div class="nh"><span class="no">'+tf('Nodo {n}',{n:n.no})+'</span><h3 id="nh-'+n.id+'">'+esc(n.name)+'</h3><span>'+tf('{n} proyectos',{n:n.projects.length})+'</span></div><div class="cells'+(n.projects.filter(p=>!p.big).length%2?" odd":"")+'">'+n.projects.map(cellHTML).join("")+'</div></section>').join("")+
 '<i class="lk l1"><i></i></i><i class="lk v v1"><i></i></i><i class="lk v v2"><i></i></i><i class="lk l2"><i></i></i></div>';
}
function detFR(p,big){
 const isCase=!p.fr.startsWith("t:"),frHref="flyrank/#"+(isCase?p.fr:p.fr.slice(2));
 const rel=p.rel?'<div class="rel">'+p.rel.map(([id,why])=>{const q=byId(id);return tf('Se conecta con {p}, en {n}.',{p:'<a href="#" data-p="'+q.id+'">'+esc(q.t)+'</a>',n:esc(q.node.name)})+' '+esc(why)+'.';}).join("<br>")+'</div>':"";
 return '<article class="det" id="det" aria-label="'+esc(p.t)+'"><div class="k">'+esc(p.o)+', '+esc(p.y)+'</div><h4>'+ico(p.id)+'<span>'+esc(p.t)+'</span></h4>'+
 '<div class="big">'+esc(p.n)+'</div><div class="bigu">'+esc(p.u)+'</div>'+(big?pv[p.big]:"")+'<p>'+esc(p.x)+'</p>'+
 '<p class="origin">'+t(isCase?'Nació en FlyRank, donde está su caso completo.':'Nació como entrega del trayecto de Frontend de FlyRank.')+' <a href="'+frHref+'">'+t(isCase?'Ver el caso':'Ver la entrega')+'</a></p>'+
 '<div class="links" style="margin-top:12px">'+p.l.slice(0,1).map(l=>'<a href="'+esc(l[1])+'">'+esc(l[0])+'</a>').join("")+'</div>'+rel+'</article>';
}
function detHTML(p){
 const n=p.node,big=p.big&&p.big!=="none";
 if(p.fr)return detFR(p,big);
 const rel=p.rel?'<div class="rel">'+p.rel.map(([id,why])=>{const q=byId(id);return tf('Se conecta con {p}, en {n}.',{p:'<a href="#" data-p="'+q.id+'">'+esc(q.t)+'</a>',n:esc(q.node.name)})+' '+esc(why)+'.';}).join("<br>")+'</div>':"";
 return '<article class="det" id="det" aria-label="'+esc(p.t)+'"><div class="k">'+esc(p.o)+', '+esc(p.y)+'</div><h4>'+ico(p.id)+'<span>'+esc(p.t)+'</span></h4>'+
 '<div class="big">'+esc(p.n)+'</div><div class="bigu">'+esc(p.u)+'</div>'+(big?pv[p.big]:"")+
 '<p>'+esc(p.x)+'</p>'+(p.r?'<p class="mine"><b>'+t('Mi parte:')+'</b> '+esc(p.r)+'</p>':"")+
 '<div class="chips">'+p.s.map(s=>'<span>'+esc(s)+'</span>').join("")+'</div><div class="links">'+p.l.map(l=>'<a href="'+esc(l[1])+'">'+esc(l[0])+'</a>').join("")+'</div>'+rel+'</article>';
}
function focusHTML(){
 const p=byId(open),n=p.node;
 const sw=NODES.map((m,i)=>(i?'<i aria-hidden="true"></i>':"")+'<button type="button" data-node="'+m.id+'" style="--c:'+C[m.id]+'" aria-pressed="'+(m===n)+'">'+esc(m.short)+' '+m.projects.length+'</button>').join("");
 let rows="";
 n.projects.forEach(q=>{rows+='<button type="button" class="row" data-p="'+q.id+'" aria-pressed="'+(q.id===open)+'"><span class="n">'+esc(q.n)+'</span><span class="t">'+esc(q.t)+'</span><span class="o">'+esc(q.o)+'</span></button>';if(q.id===open)rows+=detHTML(q);});
 return '<div class="focus" style="--c:'+C[n.id]+'"><div class="fbar"><button type="button" class="back" data-back>'+t('Volver al mapa')+'</button><div class="nsw" role="group" aria-label="'+t('Nodos')+'">'+sw+'</div></div>'+
 '<div class="fbody"><div class="fnode"><h3>'+esc(n.name)+'</h3></div>'+rows+'</div></div>';
}
function indexHTML(){
 const f=['<button type="button" data-f="all" aria-pressed="'+(filt==="all")+'">'+t('Todos')+' '+ALL.length+'</button>'].concat(NODES.map(n=>'<button type="button" data-f="'+n.id+'" data-c style="--c:'+C[n.id]+'" aria-pressed="'+(filt===n.id)+'">'+esc(n.short)+' '+n.projects.length+'</button>'));
 const list=ALL.filter(p=>filt==="all"||p.node.id===filt).sort((a,b)=>b.y-a.y);
 return '<div class="ifilt" role="group" aria-label="'+t('Filtrar por nodo')+'">'+f.join("")+'</div><div class="ihead" aria-hidden="true"><span>'+t('Proyecto')+'</span><span>'+t('Origen')+'</span><span>'+t('Año')+'</span><span>'+t('Dato')+'</span></div>'+
 list.map(p=>'<button type="button" class="irow" data-p="'+p.id+'" style="--c:'+C[p.node.id]+'"><span class="t">'+esc(p.t)+'</span><span class="o">'+esc(p.o)+'</span><span class="y">'+esc(p.y)+'</span><span class="n">'+esc(p.n)+'</span></button>').join("");
}
function render(){
 pview.innerHTML=view==="focus"?focusHTML():view==="index"?indexHTML():mapHTML();
 TFX.attach(pview.querySelector(".topo"));
 vsw.querySelectorAll("button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.v===(view==="focus"?prev:view)));
}
let prev="map";
function pulse(nid){if(RM())return;for(const l of LINKS[nid]){const el=pview.querySelector("."+l);if(el){el.classList.remove("run");void el.offsetWidth;el.classList.add("run");}}}
/* cada proyecto tiene su enlace (#p-vitales): se puede mandar y sobrevive al cambio de idioma */
const setHash=h=>{try{history.replaceState(null,"",h?"#"+h:location.pathname+location.search);}catch(e){}};
function openP(id,jump){
 if(view!=="focus")prev=view;
 const p=byId(id);
 last=id;setHash("p-"+id);vt(()=>{view="focus";open=id;render();const r=pview.querySelector('.row[aria-pressed=true]');r&&r.focus({preventScroll:true});});
 const top=docTop($("#proyectos"));if(scrollY>top+40||scrollY<top-200)scrollTo({top:top,behavior:RM()||jump?"auto":"smooth"});
}
function routeP(jump){const m=/^#p-([a-z0-9-]+)$/.exec(location.hash);if(m&&byId(m[1])&&open!==m[1])openP(m[1],jump);}
pview.addEventListener("click",e=>{
 const a=e.target.closest("[data-p]");
 if(a){e.preventDefault();const id=a.dataset.p;
  if(view==="map"){const nid=byId(id).node.id;pulse(nid);setTimeout(()=>openP(id),RM()?0:260);}else openP(id);return;}
 const nb=e.target.closest("[data-node]");if(nb){const n=NODES.find(x=>x.id===nb.dataset.node);openP(n.projects[0].id);return;}
 if(e.target.closest("[data-back]")){setHash("proyectos");vt(()=>{view=prev;open=null;render();});return;}
 const fb=e.target.closest("[data-f]");if(fb){filt=fb.dataset.f;render();pview.querySelector('[data-f="'+filt+'"]').focus();}
});
pview.addEventListener("pointermove",e=>{const c=e.target.closest(".cell");if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px");});
vsw.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(open)setHash("proyectos");vt(()=>{view=b.dataset.v;prev=view;open=null;render();});});
render();
addEventListener("hashchange",()=>routeP(false));
if(location.hash)requestAnimationFrame(()=>routeP(true));

/* ================= FRASES ================= */
const PHR=[
 "Estudiante de 4.º año de Ingeniería en Sistemas en la UTN FRRe. Hago backend, herramientas de sistemas e interfaces, y las dejo probadas para que se puedan usar.",
 "16 proyectos en cuatro áreas y tres trayectos de FlyRank aprobados, mientras curso 4.º año de Ingeniería en Sistemas.",
 "Cuando no encuentro la herramienta que necesito, la hago: un monitor de memoria NUMA, un simulador para enseñar listas enlazadas, una agenda de estudio con IA."];
function setPhrase(i){$("#phrase").textContent=t(PHR[i]);}
setPhrase(0);

/* ================= HERO SHADER ================= */
const hero=$("#hero"),cv=$("#gl"),stage=$("#stage"),labsBox=$("#nlabs"),fdots=$("#fdots");
const GLN=[...NODES].sort((a,b)=>a.gl-b.gl);
const GLOW=["#db6659","#6b8fff","#a3c75c","#c285eb"];
labsBox.innerHTML=GLN.map(n=>'<button type="button" class="nlab" data-n="'+n.id+'" data-gl="'+n.gl+'" style="--c:'+C[n.id]+'"><b>'+esc(n.short)+'</b><span>'+n.projects.length+'</span></button>').join("");
fdots.innerHTML=GLN.map((n,i)=>'<span class="fdot" style="--g:'+GLOW[i]+';--k:'+C[n.id]+'"></span>').join("");
const TOUR=["be","sy","un","fe"],KEYS=[-1,...TOUR.map(id=>GLN.findIndex(n=>n.id===id)),-2];
const TDESC={be:"APIs, bases de datos y concurrencia, probadas contra bases reales.",sy:"Herramientas que hablan con el hardware: memoria NUMA y Bluetooth.",un:"Trabajos que salieron de materias, casi todos en equipo.",fe:"Interfaces con IA, medidas con pruebas y con Lighthouse."};
const tourEl=$("#tour");
tourEl.innerHTML='<div class="tprog" aria-hidden="true">'+TOUR.map(id=>'<i style="--c:'+C[id]+'"></i>').join("")+'</div>'+
 TOUR.map((id,j)=>{const n=NODES.find(x=>x.id===id);return '<section class="tcard" style="--c:'+C[id]+'" aria-label="'+tf('Nodo {n}',{n:n.no})+', '+esc(n.name)+'" inert><span class="tno">'+tf('Nodo {n}',{n:n.no})+'</span><h3>'+esc(n.name)+'</h3><p>'+t(TDESC[id])+'</p><ul>'+
  n.projects.map(p=>'<li><button type="button" data-tp="'+p.id+'">'+ico(p.id)+'<b>'+esc(p.t)+'</b><small>'+esc(p.n+" "+p.u)+'</small></button></li>').join("")+
  '</ul><button type="button" class="tall" data-tn="'+id+'">'+tf('Ver los {n} en el mapa',{n:n.projects.length})+'</button></section>';}).join("")+
 '<a class="tskip" id="tskip" href="#proyectos">'+t('Saltar el recorrido')+'</a><p class="tend" id="tend">'+t('Abajo, los cuatro nodos con todo su detalle')+'</p>';
const tcards=[...tourEl.querySelectorAll(".tcard")],tbars=[...tourEl.querySelectorAll(".tprog i")],tskip=$("#tskip"),tend=$("#tend");
function goNode(id){
 if(view!=="map"){view="map";prev="map";open=null;render();}
 const nd=$("#n-"+id);goTo(nd,8);
 nd.classList.remove("flash");void nd.offsetWidth;nd.classList.add("flash");}
$("#howgo").addEventListener("click",()=>openP("squatgym"));
{const hw=$("#como-trabajo");if(window.IntersectionObserver){const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){hw.classList.add("on");io.disconnect();}},{threshold:.25});io.observe(hw);}else hw.classList.add("on");}
tourEl.addEventListener("click",e=>{
 const p=e.target.closest("[data-tp]");if(p){openP(p.dataset.tp);return;}
 const a=e.target.closest("[data-tn]");if(a)goNode(a.dataset.tn);});
const labEls=[...labsBox.children],dotEls=[...fdots.children];
labsBox.addEventListener("click",e=>{const b=e.target.closest(".nlab");if(!b)return;
 goNode(b.dataset.n);});

const OFF=[[-.20,.15],[.17,.21],[.21,-.14],[-.14,-.19]];
/* destino en el mapa: Sistemas arriba a la derecha, Backend arriba a la izquierda, Facultad abajo a la derecha, Frontend abajo a la izquierda */
const TGT=[[1,1],[-1,1],[1,-1],[-1,-1]];
const FS=`#version 300 es
precision highp float;
uniform float t,boot,fidx,famt,day,zm;uniform vec2 res,mouse;uniform vec2 nd[4];uniform float lw[6];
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
 float nr=9.;vec3 nk=vec3(.32,.34,.32);
 for(int i=0;i<4;i++){float r=length(p-nd[i])/zm;if(r<nr){nr=r;nk=K(i);}
  float ig=smoothstep(.4+.14*float(i),.62+.14*float(i),boot);
  float br=.85+.15*sin(t*.9+float(i)*1.7);
  float core=exp(-r*r*2200.)*1.3,halo=.010/(r+.018)*.55*br;
  c+=C(i)*(core+halo)*ig*fo(i);
  d+=(P-K(i))*min(min(core,1.)+halo*.55,1.)*ig*fo(i);}
 float wide=smoothstep(.9,1.3,asp);
 float scrim=mix(smoothstep(.25,.95,uv.y),smoothstep(.62,0.,uv.x),wide);
 vec3 night=c*(1.-.6*scrim);
 night=1.-exp(-night*1.25);
 night*=1.-.35*pow(length(uv-.5)*1.3,2.5);
 float g=fract(f*7.-t*.015);float iso=1.-smoothstep(0.,.08,min(g,1.-g));
 vec2 gq=abs(fract(p*9.+.5)-.5);float grid=1.-smoothstep(0.,.02,min(gq.x,gq.y));
 float near=1.-smoothstep(.1,.7,nr);
 d+=(P-mix(vec3(.30,.33,.31),nk,.55+.45*near))*(iso*(.07+.11*near)+grid*.035)*bt;
 vec3 paper=max(P-d,vec3(.06));
 paper=mix(paper,P,.45*scrim*(1.-day));
 paper*=1.-.06*pow(length(uv-.5)*1.3,2.5);
 vec3 col=mix(night,paper,day);
 col+=(h2(gl_FragCoord.xy+fract(t*7.)*61.)-.5)*mix(.03,.018,day);
 o=vec4(col,1);}`;
const S={t:0,last:0,raf:0,boot:0,on:true,ptr:null,lean:null,fT:-1,fIdx:-1,fAmt:0,day:0,prog:0,tour:0};
let gl=null,glOK=false,U={};
const useGL=()=>glOK;
function nodePos(i,asp,t,m,pr){
 const wide=sm(.9,1.3,asp),cx=wide*.27*asp,cy=-.14*(1-wide),s=.56+.44*wide,k=1-pr;
 let x=cx+OFF[i][0]*s+.022*Math.sin(t*.31+i*1.9)*k,y=cy+OFF[i][1]*s+.022*Math.cos(t*.27+i*2.7)*k;
 if(m){x+=(m[0]-x)*.07*k;y+=(m[1]-y)*.07*k;}
 const e=pr*pr*(3-2*pr),tx=TGT[i][0]*.25*asp,ty=TGT[i][1]*(asp<1?.16:.2)-(asp<1?.02:0);
 return[x+(tx-x)*e,y+(ty-y)*e];}
function initGL(){
 gl=cv.getContext("webgl2",{antialias:false,alpha:false,powerPreference:"low-power"});
 if(!gl)throw "sin WebGL2";
 const mk=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(s);return s;};
 const pr=gl.createProgram();
 gl.attachShader(pr,mk(gl.VERTEX_SHADER,"#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0,1);}"));
 gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw gl.getProgramInfoLog(pr);
 gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 for(const n of["t","boot","fidx","famt","day","zm","res","mouse","nd","lw"])U[n]=gl.getUniformLocation(pr,n);
}
function size(){const r=Math.min(devicePixelRatio||1,1.5)*.5;const w=Math.max(1,Math.round(cv.clientWidth*r)),h=Math.max(1,Math.round(cv.clientHeight*r));
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h);}}
/* recorrido: cada tramo del scroll lleva la cámara de una vista a la siguiente */
function camAt(k,nd,asp){const g=KEYS[k];
 if(g===-1)return[0,0,0,0,1];
 if(g===-2)return[0,0,0,asp<1?-.02:0,1.3];
 return[nd[g][0],nd[g][1],asp<1?0:-.25*asp,asp<1?.22:.03,asp<1?1.8:2.2];}
function tourKey(){const n=KEYS.length-1,u=S.tour*n,r=Math.round(u);return{u,r,fa:S.tour>0&&KEYS[r]>=0?1-sm(.2,.42,Math.abs(u-r)):0};}
function draw(){
 const W=hero.clientWidth,H=hero.clientHeight,asp=W/H,pr=S.prog;
 const m=S.lean?[(S.lean[0]-W/2)/H,(H/2-S.lean[1])/H]:null;
 let nd=[0,1,2,3].map(i=>nodePos(i,asp,S.t,m,pr)),z=1;
 if(S.tour>0&&!RM()){
  const n=KEYS.length-1,u=S.tour*n,i=Math.min(n-1,Math.floor(u)),e=sm(.28,.72,u-i);
  const A=camAt(i,nd,asp),B=camAt(i+1,nd,asp),L=j=>A[j]+(B[j]-A[j])*e;
  const cx=L(0),cy=L(1),sx=L(2),sy=L(3);z=L(4);
  nd=nd.map(q=>[(q[0]-cx)*z+sx,(q[1]-cy)*z+sy]);}
 const tk=tourKey(),fI=tk.fa>0?KEYS[tk.r]:S.fIdx,fA=tk.fa>0?tk.fa:S.fAmt;
 const sc=1+.18*pr+(z-1)*.12;
 const off=20+34*(z-1);
 labEls.forEach((el,i)=>{const on=tk.fa>.5&&i===fI;el.classList.toggle("tf",on);el.style.transform="translate("+(nd[i][0]*H+W/2)+"px,"+(H/2-nd[i][1]*H)+"px) translate(-50%,"+off.toFixed(1)+"px) scale("+(on?Math.max(sc,1.12):sc)+")";el.style.opacity=tk.fa>0&&i!==fI?(1-.65*tk.fa).toFixed(3):"";});
 if(!useGL()){
  const bt=S.boot;dotEls.forEach((el,i)=>{el.style.transform="translate("+(nd[i][0]*H+W/2)+"px,"+(H/2-nd[i][1]*H)+"px) scale("+z+")";el.style.opacity=sm(.4+.14*i,.62+.14*i,bt)*(tk.fa>0&&i!==fI?1-.6*tk.fa:1);});return;}
 size();const k=cv.width/W;
 gl.uniform1f(U.t,S.t);gl.uniform1f(U.boot,S.boot);gl.uniform1f(U.fidx,fI);gl.uniform1f(U.famt,fA);gl.uniform1f(U.day,S.day);gl.uniform1f(U.zm,z);
 gl.uniform2f(U.res,cv.width,cv.height);
 gl.uniform2f(U.mouse,S.lean&&pr<.5?S.lean[0]*k:-1,S.lean?(H-S.lean[1])*k:-1);
 gl.uniform2fv(U.nd,new Float32Array(nd.flat()));
 gl.uniform1fv(U.lw,new Float32Array([1,1-pr,1,1-pr,1,pr]));
 gl.drawArrays(gl.TRIANGLES,0,3);
}
function tick(now){
 const dt=S.last?Math.min((now-S.last)/1000,.1):0;S.last=now;
 S.t+=dt;S.boot=Math.min(1.25,S.boot+dt/1.8);
 if(S.ptr){const a=1-Math.exp(-dt*Math.LN2/.25);S.lean=S.lean?[S.lean[0]+(S.ptr[0]-S.lean[0])*a,S.lean[1]+(S.ptr[1]-S.lean[1])*a]:S.ptr.slice();}
 S.fAmt+=((S.fT>=0?1:0)-S.fAmt)*(1-Math.exp(-dt*9));if(S.fT>=0)S.fIdx=S.fT;
 draw();S.raf=requestAnimationFrame(tick);
}
function update(){
 const rm=RM(),run=!rm&&!document.hidden&&S.on;
 if(run&&!S.raf){S.last=0;S.raf=requestAnimationFrame(tick);}
 else if(!run&&S.raf){cancelAnimationFrame(S.raf);S.raf=0;}
 if(rm){S.t=14;S.boot=1.25;S.lean=null;S.fAmt=S.fT>=0?1:0;S.fIdx=S.fT;}
 if(!S.raf)draw();
}
const c01=x=>Math.min(1,Math.max(0,x));
function tourUI(){
 const tk=tourKey(),on=S.tour>0&&S.tour<.92;
 tcards.forEach((c,j)=>{const a=tk.r===j+1?tk.fa:0;c.style.setProperty("--o",a.toFixed(3));c.style.setProperty("--dy",((1-a)*16*(tk.u<j+1?1:-1)).toFixed(1)+"px");c.toggleAttribute("inert",a<.5);});
 tbars.forEach((b,j)=>b.classList.toggle("on",S.tour>0&&tk.u>=j+.6));
 tourEl.querySelector(".tprog").style.opacity=on?1:0;
 tskip.style.opacity=on?1:0;tskip.toggleAttribute("inert",!on);
 tend.style.opacity=sm(.86,.97,S.tour).toFixed(3);}
function onScroll(){
 const H=hero.offsetHeight,span=stage.offsetHeight-H,st=scrollY,ia=Math.min(span,.75*H);
 S.prog=ia>0?c01(st/ia):0;S.tour=span>ia?c01((st-ia)/(span-ia)):0;
 S.day=sm(.05,.8,S.prog);hero.style.setProperty("--day",S.day.toFixed(3));
 tourUI();if(!S.raf)draw();
}
/* al llegar al mapa, el cuadrado se abre desde las esquinas y se encienden sus líneas */
let grown=false;
new IntersectionObserver(([en])=>{
 if(!en.isIntersecting||grown||view!=="map"||RM()||stage.classList.contains("cut"))return;
 grown=true;const tp=pview.querySelector(".topo");if(!tp)return;
 tp.classList.remove("grow");void tp.offsetWidth;tp.classList.add("grow");
 setTimeout(()=>{for(const l of pview.querySelectorAll(".lk")){l.classList.remove("run");void l.offsetWidth;l.classList.add("run");}},800);
},{threshold:.2}).observe($("#proyectos"));
try{initGL();glOK=true;}catch(err){hero.classList.add("nogl");console.warn("Shader de muestra desactivado:",err);}
/* si el teléfono le quita la GPU a la página, la portada sigue con los puntos de respaldo */
cv.addEventListener("webglcontextlost",e=>{e.preventDefault();glOK=false;hero.classList.add("nogl");draw();});
cv.addEventListener("webglcontextrestored",()=>{try{initGL();glOK=true;hero.classList.remove("nogl");draw();}catch(err){}});
hero.addEventListener("pointermove",e=>{const r=hero.getBoundingClientRect();S.ptr=[e.clientX-r.left,e.clientY-r.top];});
hero.addEventListener("pointerleave",()=>{S.ptr=null;});
const setF=(el,on)=>{S.fT=on?+el.dataset.gl:-1;if(!S.raf)update();};
labsBox.addEventListener("pointerover",e=>{const b=e.target.closest(".nlab");if(b)setF(b,true);});
labsBox.addEventListener("pointerout",e=>{const b=e.target.closest(".nlab");if(b)setF(b,false);});
labsBox.addEventListener("focusin",e=>{const b=e.target.closest(".nlab");if(b)setF(b,true);});
labsBox.addEventListener("focusout",()=>setF(null,false));
addEventListener("scroll",onScroll,{passive:true});
document.addEventListener("visibilitychange",update);
RMQ.addEventListener("change",()=>{update();});
new IntersectionObserver(([en])=>{S.on=en.isIntersecting;update();}).observe(hero);
new ResizeObserver(()=>{onScroll();}).observe(hero);
onScroll();update();

/* cierre: se enciende al entrar, copia el correo y manda la señal */
(function(){
 const box=$("#contacto"),btn=$("#copyM"),st=$("#cstat"),lt=$("#ltime"),MAIL="braianwolkowyski2005@gmail.com";
 const fmt=new Intl.DateTimeFormat(window.I18N.lang==="es"?"es-AR":"en-US",{timeZone:"America/Buenos_Aires",hour:"2-digit",minute:"2-digit",hour12:false});
 let tm=0;const tick=()=>{lt.textContent=fmt.format(new Date());};
 tick();
 if(!RM())box.classList.add("arm");
 new IntersectionObserver(es=>{for(const e of es){
  if(e.isIntersecting){tick();clearInterval(tm);tm=setInterval(tick,30000);
   if(!box.classList.contains("lit")){if(RM())box.classList.remove("arm");else requestAnimationFrame(()=>box.classList.add("lit"));}}
  else clearInterval(tm);}},{threshold:.35}).observe(box);
 /* los cuatro nodos flotan todo el tiempo y las líneas que los unen se curvan con ellos, como en la portada */
 const P=[[140,240],[860,240],[140,780],[860,780]],O=[500,500],
  cns=[...box.querySelectorAll(".cn")],cnl=[...box.querySelectorAll(".cnl")],ln=[...box.querySelectorAll(".cnet path.ln")],sp=[...box.querySelectorAll(".cnet path.sp")];
 const PAIRS=[[0,4],[1,4],[2,4],[3,4],[0,1],[2,3]];
 let fr=0,on=false,t0=0;
 const curve=(a,b,k,t)=>{const mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,w=Math.sin(t*.45+k*1.7)*.09*L;
  return "M"+a[0].toFixed(1)+" "+a[1].toFixed(1)+" Q"+(mx-dy/L*w).toFixed(1)+" "+(my+dx/L*w).toFixed(1)+" "+b[0].toFixed(1)+" "+b[1].toFixed(1);};
 function frame(now){
  fr=0;if(!on)return;if(!t0)t0=now;const t=(now-t0)/1000+3;
  const Q=P.map((p,i)=>{const ph=i*1.9;return[p[0]+26*Math.sin(t*.31+ph)+9*Math.sin(t*.83+ph*2),p[1]+22*Math.cos(t*.27+ph*1.3)+7*Math.cos(t*.71+ph)];});
  Q.push([O[0]+10*Math.sin(t*.2),O[1]+8*Math.cos(t*.23)]);
  Q.slice(0,4).forEach((q,i)=>{for(const el of[cns[i],cnl[i]]){el.style.setProperty("--x",q[0]/10+"%");el.style.setProperty("--y",q[1]/10+"%");}});
  PAIRS.forEach((pr,k)=>ln[k].setAttribute("d",curve(Q[pr[0]],Q[pr[1]],k,t)));
  sp.forEach((el,i)=>el.setAttribute("d",curve(Q[4],Q[i],i,t)));
  fr=requestAnimationFrame(frame);
 }
 const run=v=>{on=v&&!RM()&&!document.hidden;box.classList.toggle("flow",on);if(on&&!fr)fr=requestAnimationFrame(frame);};
 let seen=false;
 new IntersectionObserver(es=>{seen=es[0].isIntersecting;run(seen);}).observe(box);
 document.addEventListener("visibilitychange",()=>run(seen));
 RMQ.addEventListener("change",()=>run(seen));
 async function copyText(t){
  try{await navigator.clipboard.writeText(t);return true;}catch(_){}
  const ta=document.createElement("textarea");ta.value=t;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;opacity:0;top:0;left:0";
  document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand("copy");}catch(_){}ta.remove();return ok;}
 let back=0;
 btn.addEventListener("click",async()=>{
  const ok=await copyText(MAIL);clearTimeout(back);
  if(ok){btn.classList.add("ok");btn.querySelector("span").textContent=t("Copiado");st.textContent=t("Correo copiado. Pegalo donde quieras.");
   if(!RM()){box.classList.remove("send");void box.offsetWidth;box.classList.add("send");}
   back=setTimeout(()=>{btn.classList.remove("ok");btn.querySelector("span").textContent=t("Copiar correo");st.textContent="";box.classList.remove("send");},2600);}
  else{st.textContent=t("No pude copiarlo. Tocá el correo para abrir tu programa de mail, o seleccionalo y copialo.");
   const r=document.createRange();r.selectNodeContents($("#mailA"));const sel=getSelection();sel.removeAllRanges();sel.addRange(r);}
 });
})();

/* mapa de competencias: cada una prende su línea y cuenta en el centro dónde la practico */
(function(){
 const box=$("#competencias"),core=box.querySelector(".cmpcore"),sel=core.querySelector(".cmpsel"),lines=[...box.querySelectorAll(".cmplines line")],btns=[...box.querySelectorAll(".cmpb")];
 const lit=k=>lines.forEach(l=>l.classList.toggle("on",l.style.getPropertyValue("--k").trim()===String(k)));
 let cur=null;
 function pick(b){
  cur=cur===b?null:b;
  btns.forEach(x=>x.setAttribute("aria-pressed",String(x===cur)));
  core.classList.toggle("sel",!!cur);
  if(cur){sel.innerHTML='<b>'+esc(cur.querySelector("b").textContent)+'</b><small>'+esc(cur.dataset.x)+'</small>';lit(cur.parentNode.style.getPropertyValue("--k").trim());}
  else{sel.textContent="";lit(-1);}
 }
 btns.forEach(b=>{
  b.addEventListener("click",()=>pick(b));
  b.addEventListener("pointerenter",()=>{if(!cur)lit(b.parentNode.style.getPropertyValue("--k").trim());});
  b.addEventListener("pointerleave",()=>{if(!cur)lit(-1);});
  b.addEventListener("pointermove",e=>{const r=b.getBoundingClientRect();b.style.setProperty("--mx",(e.clientX-r.left)+"px");b.style.setProperty("--my",(e.clientY-r.top)+"px");});
 });
 if(RM()||!window.IntersectionObserver)return;
 for(const li of box.querySelectorAll(".cmpc")){const c=+li.style.gridColumnStart||2,r=+li.style.gridRowStart||2;li.style.setProperty("--fx",(2-c)*60+"px");li.style.setProperty("--fy",(2-r)*50+"px");}
 const r=box.getBoundingClientRect();if(r.top<innerHeight*.9)return;
 box.classList.add("pre");
 const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();box.classList.add("go");void box.offsetWidth;box.classList.remove("pre");}},{threshold:.25});
 io.observe(box.querySelector(".cmpmap"));
})();

/* ================= PASANTÍA Y CERTIFICADOS ================= */
(function(){
 const box=$("#pasantia");
 if(RM())box.classList.add("on");
 new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)box.classList.add("on");},{threshold:.4}).observe(box);
 const ACAD=[["Desarrollo sobre la plataforma de Claude", [["building-with-the-claude-api", "Building with the Claude API", "2026-07-28", 1], ["claude-platform-101", "Claude Platform 101", "2026-07-28", 0], ["mcp-introduction", "Introduction to Model Context Protocol", "2026-07-29", 0], ["mcp-advanced-topics", "Model Context Protocol: Advanced Topics", "2026-07-29", 1], ["claude-amazon-bedrock", "Claude with Amazon Bedrock", "2026-07-30", 0], ["claude-google-cloud", "Claude on Google Cloud", "2026-07-29", 0]]], ["Claude Code y agentes", [["claude-code-101", "Claude Code 101", "2026-07-27", 0], ["claude-code-in-action", "Claude Code in Action", "2026-07-27", 1], ["agent-skills", "Introduction to agent skills", "2026-07-29", 0], ["subagents", "Introduction to subagents", "2026-07-29", 1]]], ["AI Fluency y uso de Claude", [["ai-fluency-framework-foundations", "AI Fluency: Framework & Foundations", "2026-07-27", 0], ["ai-capabilities-limitations", "AI Capabilities and Limitations", "2026-07-27", 0], ["ai-fluency-builders", "AI Fluency for Builders", "2026-07-27", 0], ["claude-101", "Claude 101", "2026-07-27", 0], ["claude-cowork", "Introduction to Claude Cowork", "2026-07-27", 0], ["ai-fluency-students", "AI Fluency for students", "2026-07-27", 0], ["ai-fluency-small-businesses", "AI Fluency for Small Businesses", "2026-07-27", 0], ["ai-fluency-educators", "AI Fluency for educators", "2026-07-27", 0], ["teaching-ai-fluency", "Teaching AI Fluency", "2026-07-27", 0], ["ai-fluency-nonprofits", "AI Fluency for nonprofits", "2026-07-27", 0]]]];
 const fd=fmtDate,SKC={"building-with-the-claude-api": "https://verify.skilljar.com/c/hode8qkmys8e", "claude-platform-101": "https://verify.skilljar.com/c/pz2vg57pgefr", "mcp-introduction": "https://verify.skilljar.com/c/rfbdvhsya3no", "mcp-advanced-topics": "https://verify.skilljar.com/c/gkug5yywkbnt", "claude-amazon-bedrock": "https://verify.skilljar.com/c/tcz3sxwxmhmc", "claude-google-cloud": "https://verify.skilljar.com/c/7qdg8wppqkpe", "claude-code-101": "https://verify.skilljar.com/c/gmn3sewox3e7", "claude-code-in-action": "https://verify.skilljar.com/c/fdkisc7uuj53", "agent-skills": "https://verify.skilljar.com/c/qsbjsdkmpeiy", "subagents": "https://verify.skilljar.com/c/gjcfozq93njh", "ai-fluency-framework-foundations": "https://verify.skilljar.com/c/2tek5p3me734", "ai-capabilities-limitations": "https://verify.skilljar.com/c/ro8ahd4xqu98", "ai-fluency-builders": "https://verify.skilljar.com/c/ipkq3wbi3udr", "claude-101": "https://verify.skilljar.com/c/4n9hztx8qsqh", "claude-cowork": "https://verify.skilljar.com/c/3dq5hak3tnye", "ai-fluency-students": "https://verify.skilljar.com/c/cp6jeyv8nrpb", "ai-fluency-small-businesses": "https://verify.skilljar.com/c/7xiept9viwf8", "ai-fluency-educators": "https://verify.skilljar.com/c/vgdikmp4qp3y", "teaching-ai-fluency": "https://verify.skilljar.com/c/b4pwferfgg8v", "ai-fluency-nonprofits": "https://verify.skilljar.com/c/gsavjhuez2ss"};
 const vlink=c=>'<a href="'+SKC[c[0]]+'">'+t('Verificar')+'</a>';
 const PILES=[
  {id:"fr",name:"FlyRank AI",c:"#183f31",n:3,cls:"fr",items:[["AI Fluency","2026-10-07","#80550c"],["Backend AI Engineering","2026-10-16","#2f4fa8"],["Front-end AI Engineering","2026-12-07","#6b3a8a"]]},
  {id:"an",name:"Anthropic Academy",c:"#6c9bcf",c2:"#c9c8d9",n:20,img:"academy/building-with-the-claude-api.webp"},
  {id:"aws",name:"AWS Academy",c:"#e3d3a8",n:1,items:[["Generative AI Foundations","12 h, 2026","#b08a2e","https://www.credly.com/badges/45460ab6-fbf3-4e7f-88d4-d617ce499073"]]},
  {id:"inf",name:"Informatorio, Chaco",c:"#c9d6e3",n:2,items:[["Desarrollo Web: Python, Django, SQL, POO y programación funcional","200 h, 2025","#4a6f95","https://campus-informatorio.chaco.gob.ar/mod/customcert/verify_certificate.php?code=8t2eyH3d4r&qrcode=1"],["Introducción a la Programación: HTML, CSS, Git y GitHub","56 h, 2025","#4a6f95","https://campus-informatorio.chaco.gob.ar/mod/customcert/verify_certificate.php?code=xCQI2jhhQb&qrcode=1"]]},
  {id:"ja",name:"Junior Achievement",c:"#e2cdc9",n:1,items:[["Yo puedo programar","16 h, 2023, con Microsoft","#9a5a4e"]]}];
 const folds=$("#folds"),list=$("#clist"),panel=$("#cpanel"),cpt=$("#cpt");let cur="";
 const LABEL={fr:t("Pasantía"),an:"Anthropic Academy",aws:"AWS Academy",inf:"Informatorio, Chaco",ja:"Junior Achievement"};
 const EM={fr:'<span class="em"><i style="--k:#e0a43a"></i><i style="--k:#7d9bff"></i><i style="--k:#c58cf0"></i></span>',an:'<span class="em th" style="background-image:url(academy/claude-code-in-action.webp)"></span>',aws:'<span class="em mono">AWS</span>',inf:'<span class="em mono">INF</span>',ja:'<span class="em mono">JA</span>'};
 const COL={fr:"#2c5a46",an:"#5a86b8",aws:"#b8954a",inf:"#6f8eae",ja:"#a87a70"};
 folds.innerHTML=PILES.map(p=>{const img=p.img?'style="background-image:url('+p.img+')"':'';
  return '<button type="button" class="fold" data-pile="'+p.id+'" aria-expanded="false" aria-controls="cpanel" style="--c:'+COL[p.id]+'"><span class="art"><span class="bk"></span>'+(p.n>1?'<span class="pp"></span>':'')+'<span class="pp" '+img+'></span><span class="fr" aria-hidden="true">'+p.n+'</span><span class="lb" aria-hidden="true">'+EM[p.id]+'</span></span><b>'+LABEL[p.id]+'</b><small>'+(p.n===1?t("1 certificado"):tf("{n} certificados",{n:p.n}))+'</small></button>';}).join("");
 function show(id){
  cur=id;folds.querySelectorAll(".fold").forEach(b=>b.setAttribute("aria-expanded",b.dataset.pile===id));
  if(!id){panel.classList.remove("open");return;}
  const p=PILES.find(x=>x.id===id);let h="",i=0;
  if(id==="an"){
   const feat=ACAD.flatMap(g=>g[1]).filter(c=>c[3]);
   h+='<p class="cgroup">'+t('Destacados')+'</p>'+feat.map(c=>'<div class="ctile feat" style="--i:'+(i++)+';--c:#6c9bcf"><a class="th" href="academy/'+c[0]+'.pdf" style="background-image:url(academy/'+c[0]+'.webp)" aria-label="'+esc(tf('Certificado de {c}, en PDF',{c:c[1]}))+'"></a><div><b>'+c[1]+'</b><span>'+fd(c[2])+'</span>'+vlink(c)+'</div></div>').join("");
   for(const g of ACAD){const rest=g[1].filter(c=>!c[3]);if(!rest.length)continue;
    h+='<p class="cgroup">'+t(g[0].replace("Desarrollo sobre la plataforma de Claude","Plataforma de Claude"))+'</p>'+rest.map(c=>'<div class="ctile" style="--i:'+(i++)+';--c:#6c9bcf"><b>'+c[1]+'</b><span>'+fd(c[2])+'</span>'+vlink(c)+'</div>').join("");}
  }else{
   h=p.items.map(c=>'<div class="ctile" style="--i:'+(i++)+';--c:'+c[2]+'"><b>'+t(c[0])+'</b><span>'+(id==="fr"?tf('Trayecto completo, {d}',{d:fd(c[1])}):t(c[1]))+'</span>'+(id==="fr"?'<a href="flyrank/#f-cert">'+t('Ver en la pasantía')+'</a>':(c[3]?'<a href="'+c[3]+'">'+t('Verificar')+'</a>':''))+'</div>').join("");
  }
  cpt.textContent=LABEL[id]+(p.n>1?", "+tf("{n} certificados",{n:p.n}):"");
  list.innerHTML=h;list.scrollLeft=0;panel.classList.add("open");
 }
 folds.addEventListener("click",e=>{const b=e.target.closest(".fold");if(b)show(cur===b.dataset.pile?"":b.dataset.pile);});
 $("#cprev").addEventListener("click",()=>list.scrollBy({left:-list.clientWidth*.8,behavior:RM()?"auto":"smooth"}));
 $("#cnext").addEventListener("click",()=>list.scrollBy({left:list.clientWidth*.8,behavior:RM()?"auto":"smooth"}));
 $("#cpx").addEventListener("click",()=>{const f=folds.querySelector('[data-pile="'+cur+'"]');show("");if(f)f.focus();});
})();

$("#lxmini").innerHTML=labSVG("lqh1",false).replace('class="lqsvg"','class="lqsvg lxmap"');
