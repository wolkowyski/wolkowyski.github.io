/* ================= DATA ================= */
/* las páginas de adentro (sobre-mi/, proyectos/) cargan este mismo archivo con data-root="../" */
const R0=document.body.dataset.root||"";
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
const pview=$("#pview")||document.createElement("div"),vsw=$("#vsw")||document.createElement("div");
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
 const isCase=!p.fr.startsWith("t:"),frHref=R0+"flyrank/#"+(isCase?p.fr:p.fr.slice(2));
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
 return '<div class="focus" style="--c:'+C[n.id]+'"><div class="fbar"><button type="button" class="back" data-back>'+t(prev==="stack"?'Volver a Stack':prev==="index"?'Volver al índice':'Volver al mapa')+'</button><div class="nsw" role="group" aria-label="'+t('Nodos')+'">'+sw+'</div></div>'+
 '<div class="fbody"><div class="fnode"><h3>'+esc(n.name)+'</h3></div>'+rows+'</div></div>';
}
function indexHTML(){
 const f=['<button type="button" data-f="all" aria-pressed="'+(filt==="all")+'">'+t('Todos')+' '+ALL.length+'</button>'].concat(NODES.map(n=>'<button type="button" data-f="'+n.id+'" data-c style="--c:'+C[n.id]+'" aria-pressed="'+(filt===n.id)+'">'+esc(n.short)+' '+n.projects.length+'</button>'));
 const list=ALL.filter(p=>filt==="all"||p.node.id===filt).sort((a,b)=>b.y-a.y);
 return '<div class="ifilt" role="group" aria-label="'+t('Filtrar por nodo')+'">'+f.join("")+'</div><div class="ihead" aria-hidden="true"><span>'+t('Proyecto')+'</span><span>'+t('Origen')+'</span><span>'+t('Año')+'</span><span>'+t('Dato')+'</span></div>'+
 list.map(p=>'<button type="button" class="irow" data-p="'+p.id+'" style="--c:'+C[p.node.id]+'"><span class="t">'+esc(p.t)+'</span><span class="o">'+esc(p.o)+'</span><span class="y">'+esc(p.y)+'</span><span class="n">'+esc(p.n)+'</span></button>').join("");
}
/* Íconos de Stack, en 24 x 24 y del color de su grupo (currentColor). Los logos salen de Simple Icons (CC0, simpleicons.org); los que no tienen logo público son dibujos propios. Todo queda dentro del archivo, sin CDN. */
const TICO={"Python":"<path d=\"M11.858 0c-.978.005-1.913.088-2.736.234C6.7.662 6.26 1.558 6.26 3.21v2.182h5.725v.727H4.111c-1.664 0-3.121 1-3.577 2.903-.526 2.181-.549 3.542 0 5.82.407 1.694 1.379 2.902 3.043 2.902h1.969v-2.616c0-1.89 1.635-3.557 3.576-3.557h5.72c1.591 0 2.862-1.31 2.862-2.91v-5.45c0-1.553-1.309-2.718-2.863-2.977A18 18 0 0 0 11.858 0M8.762 1.755c.591 0 1.074.491 1.074 1.095 0 .601-.483 1.087-1.074 1.087A1.08 1.08 0 0 1 7.688 2.85c0-.604.48-1.095 1.074-1.095m9.656 4.364v2.543c0 1.971-1.671 3.63-3.577 3.63H9.122c-1.566 0-2.862 1.34-2.862 2.91v5.452c0 1.551 1.349 2.464 2.862 2.91 1.813.532 3.55.628 5.72 0 1.44-.418 2.862-1.258 2.862-2.91V18.47h-5.719v-.727h8.582c1.664 0 2.284-1.16 2.862-2.903.598-1.793.573-3.518 0-5.819-.41-1.656-1.196-2.903-2.862-2.903zm-3.216 13.807a1.08 1.08 0 0 1 1.074 1.088c0 .604-.48 1.094-1.074 1.094-.592 0-1.075-.49-1.075-1.094 0-.601.483-1.088 1.075-1.088\"/>","Java":"<path d=\"M11.915 0 11.7.215C9.515 2.4 7.47 6.39 6.046 10.483c-1.064 1.024-3.633 2.81-3.711 3.551-.093.87 1.746 2.611 1.55 3.235-.198.625-1.304 1.408-1.014 1.939.1.188.823.011 1.277-.491a13.389 13.389 0 0 0-.017 2.14c.076.906.27 1.668.643 2.232.372.563.956.911 1.667.911.397 0 .727-.114 1.024-.264.298-.149.571-.33.91-.5.68-.34 1.634-.666 3.53-.604 1.903.062 2.872.39 3.559.704.687.314 1.15.664 1.925.664.767 0 1.395-.336 1.807-.9.412-.563.631-1.33.72-2.24.06-.623.055-1.32 0-2.066.454.45 1.117.604 1.213.424.29-.53-.816-1.314-1.013-1.937-.198-.624 1.642-2.366 1.549-3.236-.08-.748-2.707-2.568-3.748-3.586C16.428 6.374 14.308 2.394 12.13.215zm.175 6.038a2.95 2.95 0 0 1 2.943 2.942 2.95 2.95 0 0 1-2.943 2.943A2.95 2.95 0 0 1 9.148 8.98a2.95 2.95 0 0 1 2.942-2.942zM8.685 7.983a3.515 3.515 0 0 0-.145.997c0 1.951 1.6 3.55 3.55 3.55 1.95 0 3.55-1.598 3.55-3.55 0-.329-.046-.648-.132-.951.334.095.64.208.915.336a42.699 42.699 0 0 1 2.042 5.829c.678 2.545 1.01 4.92.846 6.607-.082.844-.29 1.51-.606 1.94-.315.431-.713.651-1.315.651-.593 0-.932-.27-1.673-.61-.741-.338-1.825-.694-3.792-.758-1.974-.064-3.073.293-3.821.669-.375.188-.659.373-.911.5s-.466.2-.752.2c-.53 0-.876-.209-1.16-.64-.285-.43-.474-1.101-.545-1.948-.141-1.693.176-4.069.823-6.614a43.155 43.155 0 0 1 1.934-5.783c.348-.167.749-.31 1.192-.425zm-3.382 4.362a.216.216 0 0 1 .13.031c-.166.56-.323 1.116-.463 1.665a33.849 33.849 0 0 0-.547 2.555 3.9 3.9 0 0 0-.2-.39c-.58-1.012-.914-1.642-1.16-2.08.315-.24 1.679-1.755 2.24-1.781zm13.394.01c.562.027 1.926 1.543 2.24 1.783-.246.438-.58 1.068-1.16 2.08a4.428 4.428 0 0 0-.163.309 32.354 32.354 0 0 0-.562-2.49 40.579 40.579 0 0 0-.482-1.652.216.216 0 0 1 .127-.03z\"/>","Rust":"<path d=\"M23.8346 11.7033l-1.0073-.6236a13.7268 13.7268 0 00-.0283-.2936l.8656-.8069a.3483.3483 0 00-.1154-.578l-1.1066-.414a8.4958 8.4958 0 00-.087-.2856l.6904-.9587a.3462.3462 0 00-.2257-.5446l-1.1663-.1894a9.3574 9.3574 0 00-.1407-.2622l.49-1.0761a.3437.3437 0 00-.0274-.3361.3486.3486 0 00-.3006-.154l-1.1845.0416a6.7444 6.7444 0 00-.1873-.2268l.2723-1.153a.3472.3472 0 00-.417-.4172l-1.1532.2724a14.0183 14.0183 0 00-.2278-.1873l.0415-1.1845a.3442.3442 0 00-.49-.328l-1.076.491c-.0872-.0476-.1742-.0952-.2623-.1407l-.1903-1.1673A.3483.3483 0 0016.256.955l-.9597.6905a8.4867 8.4867 0 00-.2855-.086l-.414-1.1066a.3483.3483 0 00-.5781-.1154l-.8069.8666a9.2936 9.2936 0 00-.2936-.0284L12.2946.1683a.3462.3462 0 00-.5892 0l-.6236 1.0073a13.7383 13.7383 0 00-.2936.0284L9.9803.3374a.3462.3462 0 00-.578.1154l-.4141 1.1065c-.0962.0274-.1903.0567-.2855.086L7.744.955a.3483.3483 0 00-.5447.2258L7.009 2.348a9.3574 9.3574 0 00-.2622.1407l-1.0762-.491a.3462.3462 0 00-.49.328l.0416 1.1845a7.9826 7.9826 0 00-.2278.1873L3.8413 3.425a.3472.3472 0 00-.4171.4171l.2713 1.1531c-.0628.075-.1255.1509-.1863.2268l-1.1845-.0415a.3462.3462 0 00-.328.49l.491 1.0761a9.167 9.167 0 00-.1407.2622l-1.1662.1894a.3483.3483 0 00-.2258.5446l.6904.9587a13.303 13.303 0 00-.087.2855l-1.1065.414a.3483.3483 0 00-.1155.5781l.8656.807a9.2936 9.2936 0 00-.0283.2935l-1.0073.6236a.3442.3442 0 000 .5892l1.0073.6236c.008.0982.0182.1964.0283.2936l-.8656.8079a.3462.3462 0 00.1155.578l1.1065.4141c.0273.0962.0567.1914.087.2855l-.6904.9587a.3452.3452 0 00.2268.5447l1.1662.1893c.0456.088.0922.1751.1408.2622l-.491 1.0762a.3462.3462 0 00.328.49l1.1834-.0415c.0618.0769.1235.1528.1873.2277l-.2713 1.1541a.3462.3462 0 00.4171.4161l1.153-.2713c.075.0638.151.1255.2279.1863l-.0415 1.1845a.3442.3442 0 00.49.327l1.0761-.49c.087.0486.1741.0951.2622.1407l.1903 1.1662a.3483.3483 0 00.5447.2268l.9587-.6904a9.299 9.299 0 00.2855.087l.414 1.1066a.3452.3452 0 00.5781.1154l.8079-.8656c.0972.0111.1954.0203.2936.0294l.6236 1.0073a.3472.3472 0 00.5892 0l.6236-1.0073c.0982-.0091.1964-.0183.2936-.0294l.8069.8656a.3483.3483 0 00.578-.1154l.4141-1.1066a8.4626 8.4626 0 00.2855-.087l.9587.6904a.3452.3452 0 00.5447-.2268l.1903-1.1662c.088-.0456.1751-.0931.2622-.1407l1.0762.49a.3472.3472 0 00.49-.327l-.0415-1.1845a6.7267 6.7267 0 00.2267-.1863l1.1531.2713a.3472.3472 0 00.4171-.416l-.2713-1.1542c.0628-.0749.1255-.1508.1863-.2278l1.1845.0415a.3442.3442 0 00.328-.49l-.49-1.076c.0475-.0872.0951-.1742.1407-.2623l1.1662-.1893a.3483.3483 0 00.2258-.5447l-.6904-.9587.087-.2855 1.1066-.414a.3462.3462 0 00.1154-.5781l-.8656-.8079c.0101-.0972.0202-.1954.0283-.2936l1.0073-.6236a.3442.3442 0 000-.5892zm-6.7413 8.3551a.7138.7138 0 01.2986-1.396.714.714 0 11-.2997 1.396zm-.3422-2.3142a.649.649 0 00-.7715.5l-.3573 1.6685c-1.1035.501-2.3285.7795-3.6193.7795a8.7368 8.7368 0 01-3.6951-.814l-.3574-1.6684a.648.648 0 00-.7714-.499l-1.473.3158a8.7216 8.7216 0 01-.7613-.898h7.1676c.081 0 .1356-.0141.1356-.088v-2.536c0-.074-.0536-.0881-.1356-.0881h-2.0966v-1.6077h2.2677c.2065 0 1.1065.0587 1.394 1.2088.0901.3533.2875 1.5044.4232 1.8729.1346.413.6833 1.2381 1.2685 1.2381h3.5716a.7492.7492 0 00.1296-.0131 8.7874 8.7874 0 01-.8119.9526zM6.8369 20.024a.714.714 0 11-.2997-1.396.714.714 0 01.2997 1.396zM4.1177 8.9972a.7137.7137 0 11-1.304.5791.7137.7137 0 011.304-.579zm-.8352 1.9813l1.5347-.6824a.65.65 0 00.33-.8585l-.3158-.7147h1.2432v5.6025H3.5669a8.7753 8.7753 0 01-.2834-3.348zm6.7343-.5437V8.7836h2.9601c.153 0 1.0792.1772 1.0792.8697 0 .575-.7107.7815-1.2948.7815zm10.7574 1.4862c0 .2187-.008.4363-.0243.651h-.9c-.09 0-.1265.0586-.1265.1477v.413c0 .973-.5487 1.1846-1.0296 1.2382-.4576.0517-.9648-.1913-1.0275-.4717-.2704-1.5186-.7198-1.8436-1.4305-2.4034.8817-.5599 1.799-1.386 1.799-2.4915 0-1.1936-.819-1.9458-1.3769-2.3153-.7825-.5163-1.6491-.6195-1.883-.6195H5.4682a8.7651 8.7651 0 014.907-2.7699l1.0974 1.151a.648.648 0 00.9182.0213l1.227-1.1743a8.7753 8.7753 0 016.0044 4.2762l-.8403 1.8982a.652.652 0 00.33.8585l1.6178.7188c.0283.2875.0425.577.0425.8717zm-9.3006-9.5993a.7128.7128 0 11.984 1.0316.7137.7137 0 01-.984-1.0316zm8.3389 6.71a.7107.7107 0 01.9395-.3625.7137.7137 0 11-.9405.3635z\"/>","C++":"<path d=\"M22.394 6c-.167-.29-.398-.543-.652-.69L12.926.22c-.509-.294-1.34-.294-1.848 0L2.26 5.31c-.508.293-.923 1.013-.923 1.6v10.18c0 .294.104.62.271.91.167.29.398.543.652.69l8.816 5.09c.508.293 1.34.293 1.848 0l8.816-5.09c.254-.147.485-.4.652-.69.167-.29.27-.616.27-.91V6.91c.003-.294-.1-.62-.268-.91zM12 19.11c-3.92 0-7.109-3.19-7.109-7.11 0-3.92 3.19-7.11 7.11-7.11a7.133 7.133 0 016.156 3.553l-3.076 1.78a3.567 3.567 0 00-3.08-1.78A3.56 3.56 0 008.444 12 3.56 3.56 0 0012 15.555a3.57 3.57 0 003.08-1.778l3.078 1.78A7.135 7.135 0 0112 19.11zm7.11-6.715h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79zm2.962 0h-.79v.79h-.79v-.79h-.79v-.79h.79v-.79h.79v.79h.79z\"/>","C":"<path d=\"M16.5921 9.1962s-.354-3.298-3.627-3.39c-3.2741-.09-4.9552 2.474-4.9552 6.14 0 3.6651 1.858 6.5972 5.0451 6.5972 3.184 0 3.5381-3.665 3.5381-3.665l6.1041.365s.36 3.31-2.196 5.836c-2.552 2.5241-5.6901 2.9371-7.8762 2.9201-2.19-.017-5.2261.034-8.1602-2.97-2.938-3.0101-3.436-5.9302-3.436-8.8002 0-2.8701.556-6.6702 4.047-9.5502C7.444.72 9.849 0 12.254 0c10.0422 0 10.7172 9.2602 10.7172 9.2602z\"/>","TypeScript":"<path d=\"M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z\"/>","JavaScript":"<path d=\"M0 0h24v24H0V0zm22.034 18.276c-.175-1.095-.888-2.015-3.003-2.873-.736-.345-1.554-.585-1.797-1.14-.091-.33-.105-.51-.046-.705.15-.646.915-.84 1.515-.66.39.12.75.42.976.9 1.034-.676 1.034-.676 1.755-1.125-.27-.42-.404-.601-.586-.78-.63-.705-1.469-1.065-2.834-1.034l-.705.089c-.676.165-1.32.525-1.71 1.005-1.14 1.291-.811 3.541.569 4.471 1.365 1.02 3.361 1.244 3.616 2.205.24 1.17-.87 1.545-1.966 1.41-.811-.18-1.26-.586-1.755-1.336l-1.83 1.051c.21.48.45.689.81 1.109 1.74 1.756 6.09 1.666 6.871-1.004.029-.09.24-.705.074-1.65l.046.067zm-8.983-7.245h-2.248c0 1.938-.009 3.864-.009 5.805 0 1.232.063 2.363-.138 2.711-.33.689-1.18.601-1.566.48-.396-.196-.597-.466-.83-.855-.063-.105-.11-.196-.127-.196l-1.825 1.125c.305.63.75 1.172 1.324 1.517.855.51 2.004.675 3.207.405.783-.226 1.458-.691 1.811-1.411.51-.93.402-2.07.397-3.346.012-2.054 0-4.109 0-6.179l.004-.056z\"/>","FastAPI":"<path d=\"M12 .0387C5.3729.0384.0003 5.3931 0 11.9988c-.001 6.6066 5.372 11.9628 12 11.9625 6.628.0003 12.001-5.3559 12-11.9625-.0003-6.6057-5.3729-11.9604-12-11.96m-.829 5.4153h7.55l-7.5805 5.3284h5.1828L5.279 18.5436q2.9466-6.5444 5.892-13.0896\"/>","Spring Boot":"<path d=\"m23.693 10.7058-4.73-8.1844c-.4094-.7106-1.4166-1.2942-2.2402-1.2942H7.2725c-.819 0-1.8308.5836-2.2402 1.2942L.307 10.7058c-.4095.7106-.4095 1.873 0 2.5837l4.7252 8.189c.4094.7107 1.4166 1.2943 2.2402 1.2943h9.455c.819 0 1.826-.5836 2.2402-1.2942l4.7252-8.189c.4095-.7107.4095-1.8732 0-2.5838zM10.9763 5.7547c0-.5365.4377-.9742.9742-.9742s.9742.4377.9742.9742v5.8217c0 .5366-.4377.9742-.9742.9742s-.9742-.4376-.9742-.9742zm.9742 12.4294c-3.6427 0-6.6077-2.965-6.6077-6.6077.0047-2.0896.993-4.0521 2.6685-5.304a.8657.8657 0 0 1 1.2142.1788.8657.8657 0 0 1-.1788 1.2143c-2.1602 1.6048-2.612 4.6592-1.0072 6.8194 1.6049 2.1603 4.6593 2.612 6.8195 1.0072 1.2378-.9177 1.9673-2.372 1.9673-3.9157a4.8972 4.8972 0 0 0-1.9861-3.925c-.386-.2824-.466-.8284-.1836-1.2143.2824-.386.8283-.466 1.2143-.1835 1.6895 1.2471 2.6826 3.2238 2.6873 5.3228 0 3.6474-2.965 6.6077-6.6077 6.6077z\"/>","React":"<path d=\"M14.23 12.004a2.236 2.236 0 0 1-2.235 2.236 2.236 2.236 0 0 1-2.236-2.236 2.236 2.236 0 0 1 2.235-2.236 2.236 2.236 0 0 1 2.236 2.236zm2.648-10.69c-1.346 0-3.107.96-4.888 2.622-1.78-1.653-3.542-2.602-4.887-2.602-.41 0-.783.093-1.106.278-1.375.793-1.683 3.264-.973 6.365C1.98 8.917 0 10.42 0 12.004c0 1.59 1.99 3.097 5.043 4.03-.704 3.113-.39 5.588.988 6.38.32.187.69.275 1.102.275 1.345 0 3.107-.96 4.888-2.624 1.78 1.654 3.542 2.603 4.887 2.603.41 0 .783-.09 1.106-.275 1.374-.792 1.683-3.263.973-6.365C22.02 15.096 24 13.59 24 12.004c0-1.59-1.99-3.097-5.043-4.032.704-3.11.39-5.587-.988-6.38-.318-.184-.688-.277-1.092-.278zm-.005 1.09v.006c.225 0 .406.044.558.127.666.382.955 1.835.73 3.704-.054.46-.142.945-.25 1.44-.96-.236-2.006-.417-3.107-.534-.66-.905-1.345-1.727-2.035-2.447 1.592-1.48 3.087-2.292 4.105-2.295zm-9.77.02c1.012 0 2.514.808 4.11 2.28-.686.72-1.37 1.537-2.02 2.442-1.107.117-2.154.298-3.113.538-.112-.49-.195-.964-.254-1.42-.23-1.868.054-3.32.714-3.707.19-.09.4-.127.563-.132zm4.882 3.05c.455.468.91.992 1.36 1.564-.44-.02-.89-.034-1.345-.034-.46 0-.915.01-1.36.034.44-.572.895-1.096 1.345-1.565zM12 8.1c.74 0 1.477.034 2.202.093.406.582.802 1.203 1.183 1.86.372.64.71 1.29 1.018 1.946-.308.655-.646 1.31-1.013 1.95-.38.66-.773 1.288-1.18 1.87-.728.063-1.466.098-2.21.098-.74 0-1.477-.035-2.202-.093-.406-.582-.802-1.204-1.183-1.86-.372-.64-.71-1.29-1.018-1.946.303-.657.646-1.313 1.013-1.954.38-.66.773-1.286 1.18-1.868.728-.064 1.466-.098 2.21-.098zm-3.635.254c-.24.377-.48.763-.704 1.16-.225.39-.435.782-.635 1.174-.265-.656-.49-1.31-.676-1.947.64-.15 1.315-.283 2.015-.386zm7.26 0c.695.103 1.365.23 2.006.387-.18.632-.405 1.282-.66 1.933-.2-.39-.41-.783-.64-1.174-.225-.392-.465-.774-.705-1.146zm3.063.675c.484.15.944.317 1.375.498 1.732.74 2.852 1.708 2.852 2.476-.005.768-1.125 1.74-2.857 2.475-.42.18-.88.342-1.355.493-.28-.958-.646-1.956-1.1-2.98.45-1.017.81-2.01 1.085-2.964zm-13.395.004c.278.96.645 1.957 1.1 2.98-.45 1.017-.812 2.01-1.086 2.964-.484-.15-.944-.318-1.37-.5-1.732-.737-2.852-1.706-2.852-2.474 0-.768 1.12-1.742 2.852-2.476.42-.18.88-.342 1.356-.494zm11.678 4.28c.265.657.49 1.312.676 1.948-.64.157-1.316.29-2.016.39.24-.375.48-.762.705-1.158.225-.39.435-.788.636-1.18zm-9.945.02c.2.392.41.783.64 1.175.23.39.465.772.705 1.143-.695-.102-1.365-.23-2.006-.386.18-.63.406-1.282.66-1.933zM17.92 16.32c.112.493.2.968.254 1.423.23 1.868-.054 3.32-.714 3.708-.147.09-.338.128-.563.128-1.012 0-2.514-.807-4.11-2.28.686-.72 1.37-1.536 2.02-2.44 1.107-.118 2.154-.3 3.113-.54zm-11.83.01c.96.234 2.006.415 3.107.532.66.905 1.345 1.727 2.035 2.446-1.595 1.483-3.092 2.295-4.11 2.295-.22-.005-.406-.05-.553-.132-.666-.38-.955-1.834-.73-3.703.054-.46.142-.944.25-1.438zm4.56.64c.44.02.89.034 1.345.034.46 0 .915-.01 1.36-.034-.44.572-.895 1.095-1.345 1.565-.455-.47-.91-.993-1.36-1.565z\"/>","Next.js":"<path d=\"M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245Z\"/>","Qt 6":"<path d=\"M21.693 3.162H3.33L0 6.49v14.348h20.671L24 17.51V3.162zM12.785 18.4l-1.562.728-1.35-2.217c-.196.057-.499.09-.924.09-1.579 0-2.683-.425-3.305-1.276-.622-.85-.932-2.2-.932-4.033 0-1.84.319-3.206.949-4.098.63-.892 1.726-1.341 3.288-1.341 1.562 0 2.658.441 3.28 1.333.63.883.94 2.25.94 4.098 0 1.219-.13 2.2-.384 2.945-.261.752-.679 1.325-1.268 1.718zm4.736-1.587c-.858 0-1.447-.196-1.766-.59-.32-.392-.483-1.136-.483-2.232v-3.534H14.11V9.051h1.162V6.843h1.644V9.05h2.094v1.415h-2.094v3.346c0 .622.05 1.03.14 1.227.09.204.326.303.695.303l1.243-.05.073 1.326c-.67.13-1.186.196-1.546.196zm-8.58-9.08c-.95 0-1.604.311-1.963.94-.352.63-.532 1.629-.532 3.011 0 1.374.172 2.364.515 2.953.344.589 1.006.892 1.98.892.973 0 1.628-.295 1.971-.876.335-.58.507-1.57.507-2.953 0-1.39-.172-2.396-.523-3.026-.352-.63-1.006-.94-1.955-.94Z\"/>","Vercel AI SDK":"<path d=\"m12 1.608 12 20.784H0Z\"/>","PyJWT":"<path d=\"M10.2 0v6.456L12 8.928l1.8-2.472V0zm3.6 6.456v3.072l2.904-.96L20.52 3.36l-2.928-2.136zm2.904 2.112l-1.8 2.496 2.928.936 6.144-1.992-1.128-3.432zM17.832 12l-2.928.936 1.8 2.496 6.144 1.992 1.128-3.432zm-1.128 3.432l-2.904-.96v3.072l3.792 5.232 2.928-2.136zM13.8 17.544L12 15.072l-1.8 2.472V24h3.6zm-3.6 0v-3.072l-2.904.96L3.48 20.64l2.928 2.136zm-2.904-2.112l1.8-2.496L6.168 12 .024 13.992l1.128 3.432zM6.168 12l2.928-.936-1.8-2.496-6.144-1.992-1.128 3.432zm1.128-3.432l2.904.96V6.456L6.408 1.224 3.48 3.36Z\"/>","PostgreSQL":"<path d=\"M23.5594 14.7228a.5269.5269 0 0 0-.0563-.1191c-.139-.2632-.4768-.3418-1.0074-.2321-1.6533.3411-2.2935.1312-2.5256-.0191 1.342-2.0482 2.445-4.522 3.0411-6.8297.2714-1.0507.7982-3.5237.1222-4.7316a1.5641 1.5641 0 0 0-.1509-.235C21.6931.9086 19.8007.0248 17.5099.0005c-1.4947-.0158-2.7705.3461-3.1161.4794a9.449 9.449 0 0 0-.5159-.0816 8.044 8.044 0 0 0-1.3114-.1278c-1.1822-.0184-2.2038.2642-3.0498.8406-.8573-.3211-4.7888-1.645-7.2219.0788C.9359 2.1526.3086 3.8733.4302 6.3043c.0409.818.5069 3.334 1.2423 5.7436.4598 1.5065.9387 2.7019 1.4334 3.582.553.9942 1.1259 1.5933 1.7143 1.7895.4474.1491 1.1327.1441 1.8581-.7279.8012-.9635 1.5903-1.8258 1.9446-2.2069.4351.2355.9064.3625 1.39.3772a.0569.0569 0 0 0 .0004.0041 11.0312 11.0312 0 0 0-.2472.3054c-.3389.4302-.4094.5197-1.5002.7443-.3102.064-1.1344.2339-1.1464.8115-.0025.1224.0329.2309.0919.3268.2269.4231.9216.6097 1.015.6331 1.3345.3335 2.5044.092 3.3714-.6787-.017 2.231.0775 4.4174.3454 5.0874.2212.5529.7618 1.9045 2.4692 1.9043.2505 0 .5263-.0291.8296-.0941 1.7819-.3821 2.5557-1.1696 2.855-2.9059.1503-.8707.4016-2.8753.5388-4.1012.0169-.0703.0357-.1207.057-.1362.0007-.0005.0697-.0471.4272.0307a.3673.3673 0 0 0 .0443.0068l.2539.0223.0149.001c.8468.0384 1.9114-.1426 2.5312-.4308.6438-.2988 1.8057-1.0323 1.5951-1.6698zM2.371 11.8765c-.7435-2.4358-1.1779-4.8851-1.2123-5.5719-.1086-2.1714.4171-3.6829 1.5623-4.4927 1.8367-1.2986 4.8398-.5408 6.108-.13-.0032.0032-.0066.0061-.0098.0094-2.0238 2.044-1.9758 5.536-1.9708 5.7495-.0002.0823.0066.1989.0162.3593.0348.5873.0996 1.6804-.0735 2.9184-.1609 1.1504.1937 2.2764.9728 3.0892.0806.0841.1648.1631.2518.2374-.3468.3714-1.1004 1.1926-1.9025 2.1576-.5677.6825-.9597.5517-1.0886.5087-.3919-.1307-.813-.5871-1.2381-1.3223-.4796-.839-.9635-2.0317-1.4155-3.5126zm6.0072 5.0871c-.1711-.0428-.3271-.1132-.4322-.1772.0889-.0394.2374-.0902.4833-.1409 1.2833-.2641 1.4815-.4506 1.9143-1.0002.0992-.126.2116-.2687.3673-.4426a.3549.3549 0 0 0 .0737-.1298c.1708-.1513.2724-.1099.4369-.0417.156.0646.3078.26.3695.4752.0291.1016.0619.2945-.0452.4444-.9043 1.2658-2.2216 1.2494-3.1676 1.0128zm2.094-3.988-.0525.141c-.133.3566-.2567.6881-.3334 1.003-.6674-.0021-1.3168-.2872-1.8105-.8024-.6279-.6551-.9131-1.5664-.7825-2.5004.1828-1.3079.1153-2.4468.079-3.0586-.005-.0857-.0095-.1607-.0122-.2199.2957-.2621 1.6659-.9962 2.6429-.7724.4459.1022.7176.4057.8305.928.5846 2.7038.0774 3.8307-.3302 4.7363-.084.1866-.1633.3629-.2311.5454zm7.3637 4.5725c-.0169.1768-.0358.376-.0618.5959l-.146.4383a.3547.3547 0 0 0-.0182.1077c-.0059.4747-.054.6489-.115.8693-.0634.2292-.1353.4891-.1794 1.0575-.11 1.4143-.8782 2.2267-2.4172 2.5565-1.5155.3251-1.7843-.4968-2.0212-1.2217a6.5824 6.5824 0 0 0-.0769-.2266c-.2154-.5858-.1911-1.4119-.1574-2.5551.0165-.5612-.0249-1.9013-.3302-2.6462.0044-.2932.0106-.5909.019-.8918a.3529.3529 0 0 0-.0153-.1126 1.4927 1.4927 0 0 0-.0439-.208c-.1226-.4283-.4213-.7866-.7797-.9351-.1424-.059-.4038-.1672-.7178-.0869.067-.276.1831-.5875.309-.9249l.0529-.142c.0595-.16.134-.3257.213-.5012.4265-.9476 1.0106-2.2453.3766-5.1772-.2374-1.0981-1.0304-1.6343-2.2324-1.5098-.7207.0746-1.3799.3654-1.7088.5321a5.6716 5.6716 0 0 0-.1958.1041c.0918-1.1064.4386-3.1741 1.7357-4.4823a4.0306 4.0306 0 0 1 .3033-.276.3532.3532 0 0 0 .1447-.0644c.7524-.5706 1.6945-.8506 2.802-.8325.4091.0067.8017.0339 1.1742.081 1.939.3544 3.2439 1.4468 4.0359 2.3827.8143.9623 1.2552 1.9315 1.4312 2.4543-1.3232-.1346-2.2234.1268-2.6797.779-.9926 1.4189.543 4.1729 1.2811 5.4964.1353.2426.2522.4522.2889.5413.2403.5825.5515.9713.7787 1.2552.0696.087.1372.1714.1885.245-.4008.1155-1.1208.3825-1.0552 1.717-.0123.1563-.0423.4469-.0834.8148-.0461.2077-.0702.4603-.0994.7662zm.8905-1.6211c-.0405-.8316.2691-.9185.5967-1.0105a2.8566 2.8566 0 0 0 .135-.0406 1.202 1.202 0 0 0 .1342.103c.5703.3765 1.5823.4213 3.0068.1344-.2016.1769-.5189.3994-.9533.6011-.4098.1903-1.0957.333-1.7473.3636-.7197.0336-1.0859-.0807-1.1721-.151zm.5695-9.2712c-.0059.3508-.0542.6692-.1054 1.0017-.055.3576-.112.7274-.1264 1.1762-.0142.4368.0404.8909.0932 1.3301.1066.887.216 1.8003-.2075 2.7014a3.5272 3.5272 0 0 1-.1876-.3856c-.0527-.1276-.1669-.3326-.3251-.6162-.6156-1.1041-2.0574-3.6896-1.3193-4.7446.3795-.5427 1.3408-.5661 2.1781-.463zm.2284 7.0137a12.3762 12.3762 0 0 0-.0853-.1074l-.0355-.0444c.7262-1.1995.5842-2.3862.4578-3.4385-.0519-.4318-.1009-.8396-.0885-1.2226.0129-.4061.0666-.7543.1185-1.0911.0639-.415.1288-.8443.1109-1.3505.0134-.0531.0188-.1158.0118-.1902-.0457-.4855-.5999-1.938-1.7294-3.253-.6076-.7073-1.4896-1.4972-2.6889-2.0395.5251-.1066 1.2328-.2035 2.0244-.1859 2.0515.0456 3.6746.8135 4.8242 2.2824a.908.908 0 0 1 .0667.1002c.7231 1.3556-.2762 6.2751-2.9867 10.5405zm-8.8166-6.1162c-.025.1794-.3089.4225-.6211.4225a.5821.5821 0 0 1-.0809-.0056c-.1873-.026-.3765-.144-.5059-.3156-.0458-.0605-.1203-.178-.1055-.2844.0055-.0401.0261-.0985.0925-.1488.1182-.0894.3518-.1226.6096-.0867.3163.0441.6426.1938.6113.4186zm7.9305-.4114c.0111.0792-.049.201-.1531.3102-.0683.0717-.212.1961-.4079.2232a.5456.5456 0 0 1-.075.0052c-.2935 0-.5414-.2344-.5607-.3717-.024-.1765.2641-.3106.5611-.352.297-.0414.6111.0088.6356.1851z\"/>","SQLite":"<path d=\"M21.678.521c-1.032-.92-2.28-.55-3.513.544a8.71 8.71 0 0 0-.547.535c-2.109 2.237-4.066 6.38-4.674 9.544.237.48.422 1.093.544 1.561a13.044 13.044 0 0 1 .164.703s-.019-.071-.096-.296l-.05-.146a1.689 1.689 0 0 0-.033-.08c-.138-.32-.518-.995-.686-1.289-.143.423-.27.818-.376 1.176.484.884.778 2.4.778 2.4s-.025-.099-.147-.442c-.107-.303-.644-1.244-.772-1.464-.217.804-.304 1.346-.226 1.478.152.256.296.698.422 1.186.286 1.1.485 2.44.485 2.44l.017.224a22.41 22.41 0 0 0 .056 2.748c.095 1.146.273 2.13.5 2.657l.155-.084c-.334-1.038-.47-2.399-.41-3.967.09-2.398.642-5.29 1.661-8.304 1.723-4.55 4.113-8.201 6.3-9.945-1.993 1.8-4.692 7.63-5.5 9.788-.904 2.416-1.545 4.684-1.931 6.857.666-2.037 2.821-2.912 2.821-2.912s1.057-1.304 2.292-3.166c-.74.169-1.955.458-2.362.629-.6.251-.762.337-.762.337s1.945-1.184 3.613-1.72C21.695 7.9 24.195 2.767 21.678.521m-18.573.543A1.842 1.842 0 0 0 1.27 2.9v16.608a1.84 1.84 0 0 0 1.835 1.834h9.418a22.953 22.953 0 0 1-.052-2.707c-.006-.062-.011-.141-.016-.2a27.01 27.01 0 0 0-.473-2.378c-.121-.47-.275-.898-.369-1.057-.116-.197-.098-.31-.097-.432 0-.12.015-.245.037-.386a9.98 9.98 0 0 1 .234-1.045l.217-.028c-.017-.035-.014-.065-.031-.097l-.041-.381a32.8 32.8 0 0 1 .382-1.194l.2-.019c-.008-.016-.01-.038-.018-.053l-.043-.316c.63-3.28 2.587-7.443 4.8-9.791.066-.069.133-.128.198-.194Z\"/>","Flyway":"<path d=\"m3.02 21.055 1.12-.23c1.054-.219 2.114-.415 3.161-.66a4.955 4.952 0 0 0 3.696-3.915 6.06 6.057 0 0 0 .085-1.153l.366-.09a4.936 4.933 0 0 0 3.75-3.717 3.8 3.798 0 0 0 .128-1.06c-.002-.096 0-.193 0-.305.094-.023.18-.047.267-.067a4.552 4.549 0 0 0 2.68-1.755 5.772 5.769 0 0 0 1.005-4.854c-.021-.088-.035-.179-.061-.264a.63.629 0 0 0-.728-.432l-3.184.652-3.485.716-4.002.822q-2.186.449-4.373.893a1.125 1.125 0 0 1-.422.06c-.007-.074-.017-.14-.017-.204-.001-1.12.002-2.243-.005-3.364a.324.324 0 0 1 .174-.307 8.493 8.488 0 0 1 1.9-.86A17.205 17.194 0 0 1 7.827.315C8.373.23 8.922.181 9.47.12a26.795 26.777 0 0 1 3.526-.102c.496.01.992.051 1.487.097.542.051 1.085.11 1.623.192a14.482 14.472 0 0 1 4.007 1.124c.262.123.509.28.764.422a.215.215 0 0 1 .122.223c-.004.054 0 .11 0 .163v19.519c0 .347.045.28-.262.472a8.437 8.432 0 0 1-1.961.857 16.78 16.769 0 0 1-2.851.63c-.6.08-1.2.146-1.804.207-.277.03-.556.035-.835.043-.564.015-1.128.041-1.691.03-.636-.014-1.272-.059-1.907-.099a20.054 20.041 0 0 1-2.519-.332 13.423 13.415 0 0 1-3.224-.976c-.273-.13-.53-.29-.797-.435a.246.246 0 0 1-.144-.248c.008-.23 0-.46.003-.69 0-.049.01-.096.016-.163zm9.985-10.652a1.248 1.248 0 0 1-.09.55 2.624 2.622 0 0 1-2.045 1.84c-1.3.28-2.607.537-3.912.805l-.57.114a1.147 1.146 0 1 0 .403 2.256c.595-.11 1.186-.242 1.779-.363.064-.014.128-.022.209-.035a2.584 2.582 0 0 1-.55 1.41A2.801 2.8 0 0 1 6.516 18c-1.103.223-2.206.45-3.308.676-.052.01-.106.013-.156.02-.048-.146-.061-10.38-.014-10.63l14.048-2.883a1.523 1.522 0 0 1-.016.18 3.438 3.436 0 0 1-.738 1.502 2.399 2.397 0 0 1-1.426.804c-1.11.216-2.218.45-3.326.677l-.96.196a1.168 1.168 0 0 0-.953 1.057 1.147 1.147 0 0 0 .875 1.186 1.747 1.746 0 0 0 .807-.054c.492-.1.983-.203 1.475-.304.053-.01.108-.014.18-.023z\"/>","pytest":"<path d=\"M2.6152 0v.8867h3.8399V0zm5.0215 0v.8867h3.8418V0zm4.957 0v.8867h3.8418V0zm4.9356 0v.8867h3.8418V0zM2.4473 1.8945a.935.935 0 0 0-.9356.9356c0 .517.4185.9375.9356.9375h19.1054c.5171 0 .9356-.4204.9356-.9375a.935.935 0 0 0-.9356-.9356zm.168 2.8477V24H6.455V4.7422zm5.0214 0V20.543h3.8418V4.7422zm4.957 0V15.291h3.8497V4.7422zm4.9356 0v6.4941h3.8418V4.7422z\"/>","Docker":"<path d=\"M20.5 5A2.5 2.5 0 0 0 18 7.5 2.5 2.5 0 0 0 15.5 5H12v2a3 3 0 0 0 3 3h1.5v1.5H15A4.5 4.5 0 0 1 10.5 7V5H4a4 4 0 0 0-4 4v6a4 4 0 0 0 4 4h11a4 4 0 0 0 4-4v-5h2a3 3 0 0 0 3-3V5Z\"/>","WebGL2":"<path d=\"M3.489 10.164c-.565.548-.885 1.172-.885 1.835 0 2.167 3.415 3.921 7.631 3.921 2.339 0 4.437-.484 5.837-1.335-1.533 1.426-4.265 2.43-7.385 2.43C3.89 17.015 0 14.769 0 11.999s3.89-5.014 8.689-5.014c3.131.002 5.872 1.009 7.398 2.444-1.399-.856-3.504-1.351-5.852-1.351-2.506 0-4.73.621-6.121 1.579l.785 3.395.971-3.481h.737l.971 3.481.805-3.481h.805L7.953 14.11h-.717l-.991-3.566L5.24 14.11h-.714zm19.839 3.48h-.162v.424h-.142v-.424h-.164v-.122h.468zm.064-.122h.209l.095.364.096-.364H24v.546h-.133v-.415h-.002l-.113.415h-.109l-.115-.415h-.003v.415h-.133zm-5.699.515c-.2.084-.399.126-.601.126-.319 0-.608-.055-.863-.166q-.3825-.1665-.645-.459c-.175-.195-.311-.424-.404-.688-.093-.263-.14-.547-.14-.851 0-.313.047-.601.14-.869.093-.269.226-.502.402-.699.175-.2.39-.355.645-.468s.541-.171.863-.171c.215 0 .421.034.621.098.199.064.381.16.543.284s.295.279.399.463.169.395.193.632h-.874c-.055-.233-.159-.408-.315-.525-.155-.118-.343-.176-.567-.176-.207 0-.382.04-.526.12s-.262.187-.35.322a1.41 1.41 0 0 0-.196.459c-.039.171-.062.348-.062.532 0 .175.02.346.062.512.04.167.107.315.196.448.088.133.206.24.35.32s.319.119.526.119c.303 0 .539-.077.705-.23s.262-.375.29-.668h-.922v-.689h1.75v2.255h-.584l-.093-.472c-.162.21-.344.357-.543.441m2.708-4.14v3.395h2.033v.774h-2.949V9.897zm-9.204 1.585c.109.151.191.337.251.557.053.21.08.452.08.716v.047H9.372c.011.41.164.876.807.876.45 0 .703-.344.719-.537l.002-.042h.592l-.007.051c-.008.075-.051.222-.135.377-.049.086-.104.166-.166.239a1.3 1.3 0 0 1-.248.218c-.071.046-.158.1-.287.139-.148.047-.326.069-.543.069-.415 0-.763-.151-1.007-.434a1.43 1.43 0 0 1-.266-.482c-.06-.182-.091-.386-.091-.601 0-.485.12-.896.348-1.186.125-.158.278-.28.457-.362.191-.086.41-.131.654-.131.218 0 .413.043.581.127.165.082.304.202.415.359m-1.064.047c-.402 0-.741.357-.765.785h1.543c-.046-.528-.302-.785-.778-.785m4.373.388c.058.182.086.381.084.588 0 .19-.022.385-.064.563-.049.206-.122.39-.22.545-.11.178-.252.318-.419.415-.186.109-.408.164-.654.164-.228 0-.426-.057-.585-.173a.89.89 0 0 1-.198-.193v.282h-.561V9.983h.59v1.393c.093-.111.202-.2.324-.262.146-.078.313-.118.497-.12.199 0 .383.04.547.118.158.075.295.184.408.324.109.135.193.297.251.481m-.53.67c0-.2-.013-.459-.111-.672-.12-.26-.335-.384-.654-.384-.3 0-.506.135-.628.417-.084.195-.126.452-.126.785 0 .696.412.942.765.942.244 0 .435-.102.565-.303.125-.191.189-.462.189-.785\"/>","SVG":"<path d=\"M12 0c-1.497 0-2.749.965-3.248 2.17a3.45 3.45 0 00-.238 1.416 3.459 3.459 0 00-1.168-.834 3.508 3.508 0 00-1.463-.256 3.513 3.513 0 00-2.367 1.02c-1.06 1.058-1.263 2.625-.764 3.83.179.432.47.82.82 1.154a3.49 3.49 0 00-1.402.252C.965 9.251 0 10.502 0 12c0 1.497.965 2.749 2.17 3.248.437.181.924.25 1.414.236-.357.338-.65.732-.832 1.17-.499 1.205-.295 2.772.764 3.83 1.058 1.06 2.625 1.263 3.83.764.437-.181.83-.476 1.168-.832-.014.49.057.977.238 1.414C9.251 23.035 10.502 24 12 24c1.497 0 2.749-.965 3.248-2.17a3.45 3.45 0 00.238-1.416c.338.356.73.653 1.168.834 1.205.499 2.772.295 3.83-.764 1.06-1.058 1.263-2.625.764-3.83a3.459 3.459 0 00-.834-1.168 3.45 3.45 0 001.416-.238C23.035 14.749 24 13.498 24 12c0-1.497-.965-2.749-2.17-3.248a3.455 3.455 0 00-1.414-.236c.357-.338.65-.732.832-1.17.499-1.205.295-2.772-.764-3.83a3.513 3.513 0 00-2.367-1.02 3.508 3.508 0 00-1.463.256c-.437.181-.83.475-1.168.832a3.45 3.45 0 00-.238-1.414C14.749.965 13.498 0 12 0zm-.041 1.613a1.902 1.902 0 011.387 3.246v3.893L16.098 6A1.902 1.902 0 1118 7.902l-2.752 2.752h3.893a1.902 1.902 0 110 2.692h-3.893L18 16.098A1.902 1.902 0 1116.098 18l-2.752-2.752v3.893a1.902 1.902 0 11-2.692 0v-3.893L7.902 18A1.902 1.902 0 116 16.098l2.752-2.752H4.859a1.902 1.902 0 110-2.692h3.893L6 7.902A1.902 1.902 0 117.902 6l2.752 2.752V4.859a1.902 1.902 0 011.305-3.246z\"/>","Chrome built-in AI":"<path d=\"M12 0C8.21 0 4.831 1.757 2.632 4.501l3.953 6.848A5.454 5.454 0 0 1 12 6.545h10.691A12 12 0 0 0 12 0zM1.931 5.47A11.943 11.943 0 0 0 0 12c0 6.012 4.42 10.991 10.189 11.864l3.953-6.847a5.45 5.45 0 0 1-6.865-2.29zm13.342 2.166a5.446 5.446 0 0 1 1.45 7.09l.002.001h-.002l-5.344 9.257c.206.01.413.016.621.016 6.627 0 12-5.373 12-12 0-1.54-.29-3.011-.818-4.364zM12 16.364a4.364 4.364 0 1 1 0-8.728 4.364 4.364 0 0 1 0 8.728Z\"/>","Linux sysfs":"<path d=\"M12.504 0c-.155 0-.315.008-.48.021-4.226.333-3.105 4.807-3.17 6.298-.076 1.092-.3 1.953-1.05 3.02-.885 1.051-2.127 2.75-2.716 4.521-.278.832-.41 1.684-.287 2.489a.424.424 0 00-.11.135c-.26.268-.45.6-.663.839-.199.199-.485.267-.797.4-.313.136-.658.269-.864.68-.09.189-.136.394-.132.602 0 .199.027.4.055.536.058.399.116.728.04.97-.249.68-.28 1.145-.106 1.484.174.334.535.47.94.601.81.2 1.91.135 2.774.6.926.466 1.866.67 2.616.47.526-.116.97-.464 1.208-.946.587-.003 1.23-.269 2.26-.334.699-.058 1.574.267 2.577.2.025.134.063.198.114.333l.003.003c.391.778 1.113 1.132 1.884 1.071.771-.06 1.592-.536 2.257-1.306.631-.765 1.683-1.084 2.378-1.503.348-.199.629-.469.649-.853.023-.4-.2-.811-.714-1.376v-.097l-.003-.003c-.17-.2-.25-.535-.338-.926-.085-.401-.182-.786-.492-1.046h-.003c-.059-.054-.123-.067-.188-.135a.357.357 0 00-.19-.064c.431-1.278.264-2.55-.173-3.694-.533-1.41-1.465-2.638-2.175-3.483-.796-1.005-1.576-1.957-1.56-3.368.026-2.152.236-6.133-3.544-6.139zm.529 3.405h.013c.213 0 .396.062.584.198.19.135.33.332.438.533.105.259.158.459.166.724 0-.02.006-.04.006-.06v.105a.086.086 0 01-.004-.021l-.004-.024a1.807 1.807 0 01-.15.706.953.953 0 01-.213.335.71.71 0 00-.088-.042c-.104-.045-.198-.064-.284-.133a1.312 1.312 0 00-.22-.066c.05-.06.146-.133.183-.198.053-.128.082-.264.088-.402v-.02a1.21 1.21 0 00-.061-.4c-.045-.134-.101-.2-.183-.333-.084-.066-.167-.132-.267-.132h-.016c-.093 0-.176.03-.262.132a.8.8 0 00-.205.334 1.18 1.18 0 00-.09.4v.019c.002.089.008.179.02.267-.193-.067-.438-.135-.607-.202a1.635 1.635 0 01-.018-.2v-.02a1.772 1.772 0 01.15-.768c.082-.22.232-.406.43-.533a.985.985 0 01.594-.2zm-2.962.059h.036c.142 0 .27.048.399.135.146.129.264.288.344.465.09.199.14.4.153.667v.004c.007.134.006.2-.002.266v.08c-.03.007-.056.018-.083.024-.152.055-.274.135-.393.2.012-.09.013-.18.003-.267v-.015c-.012-.133-.04-.2-.082-.333a.613.613 0 00-.166-.267.248.248 0 00-.183-.064h-.021c-.071.006-.13.04-.186.132a.552.552 0 00-.12.27.944.944 0 00-.023.33v.015c.012.135.037.2.08.334.046.134.098.2.166.268.01.009.02.018.034.024-.07.057-.117.07-.176.136a.304.304 0 01-.131.068 2.62 2.62 0 01-.275-.402 1.772 1.772 0 01-.155-.667 1.759 1.759 0 01.08-.668 1.43 1.43 0 01.283-.535c.128-.133.26-.2.418-.2zm1.37 1.706c.332 0 .733.065 1.216.399.293.2.523.269 1.052.468h.003c.255.136.405.266.478.399v-.131a.571.571 0 01.016.47c-.123.31-.516.643-1.063.842v.002c-.268.135-.501.333-.775.465-.276.135-.588.292-1.012.267a1.139 1.139 0 01-.448-.067 3.566 3.566 0 01-.322-.198c-.195-.135-.363-.332-.612-.465v-.005h-.005c-.4-.246-.616-.512-.686-.71-.07-.268-.005-.47.193-.6.224-.135.38-.271.483-.336.104-.074.143-.102.176-.131h.002v-.003c.169-.202.436-.47.839-.601.139-.036.294-.065.466-.065zm2.8 2.142c.358 1.417 1.196 3.475 1.735 4.473.286.534.855 1.659 1.102 3.024.156-.005.33.018.513.064.646-1.671-.546-3.467-1.089-3.966-.22-.2-.232-.335-.123-.335.59.534 1.365 1.572 1.646 2.757.13.535.16 1.104.021 1.67.067.028.135.06.205.067 1.032.534 1.413.938 1.23 1.537v-.043c-.06-.003-.12 0-.18 0h-.016c.151-.467-.182-.825-1.065-1.224-.915-.4-1.646-.336-1.77.465-.008.043-.013.066-.018.135-.068.023-.139.053-.209.064-.43.268-.662.669-.793 1.187-.13.533-.17 1.156-.205 1.869v.003c-.02.334-.17.838-.319 1.35-1.5 1.072-3.58 1.538-5.348.334a2.645 2.645 0 00-.402-.533 1.45 1.45 0 00-.275-.333c.182 0 .338-.03.465-.067a.615.615 0 00.314-.334c.108-.267 0-.697-.345-1.163-.345-.467-.931-.995-1.788-1.521-.63-.4-.986-.87-1.15-1.396-.165-.534-.143-1.085-.015-1.645.245-1.07.873-2.11 1.274-2.763.107-.065.037.135-.408.974-.396.751-1.14 2.497-.122 3.854a8.123 8.123 0 01.647-2.876c.564-1.278 1.743-3.504 1.836-5.268.048.036.217.135.289.202.218.133.38.333.59.465.21.201.477.335.876.335.039.003.075.006.11.006.412 0 .73-.134.997-.268.29-.134.52-.334.74-.4h.005c.467-.135.835-.402 1.044-.7zm2.185 8.958c.037.6.343 1.245.882 1.377.588.134 1.434-.333 1.791-.765l.211-.01c.315-.007.577.01.847.268l.003.003c.208.199.305.53.391.876.085.4.154.78.409 1.066.486.527.645.906.636 1.14l.003-.007v.018l-.003-.012c-.015.262-.185.396-.498.595-.63.401-1.746.712-2.457 1.57-.618.737-1.37 1.14-2.036 1.191-.664.053-1.237-.2-1.574-.898l-.005-.003c-.21-.4-.12-1.025.056-1.69.176-.668.428-1.344.463-1.897.037-.714.076-1.335.195-1.814.12-.465.308-.797.641-.984l.045-.022zm-10.814.049h.01c.053 0 .105.005.157.014.376.055.706.333 1.023.752l.91 1.664.003.003c.243.533.754 1.064 1.189 1.637.434.598.77 1.131.729 1.57v.006c-.057.744-.48 1.148-1.125 1.294-.645.135-1.52.002-2.395-.464-.968-.536-2.118-.469-2.857-.602-.369-.066-.61-.2-.723-.4-.11-.2-.113-.602.123-1.23v-.004l.002-.003c.117-.334.03-.752-.027-1.118-.055-.401-.083-.71.043-.94.16-.334.396-.4.69-.533.294-.135.64-.202.915-.47h.002v-.002c.256-.268.445-.601.668-.838.19-.201.38-.336.663-.336zm7.159-9.074c-.435.201-.945.535-1.488.535-.542 0-.97-.267-1.28-.466-.154-.134-.28-.268-.373-.335-.164-.134-.144-.333-.074-.333.109.016.129.134.199.2.096.066.215.2.36.333.292.2.68.467 1.167.467.485 0 1.053-.267 1.398-.466.195-.135.445-.334.648-.467.156-.136.149-.267.279-.267.128.016.034.134-.147.332a8.097 8.097 0 01-.69.468zm-1.082-1.583V5.64c-.006-.02.013-.042.029-.05.074-.043.18-.027.26.004.063 0 .16.067.15.135-.006.049-.085.066-.135.066-.055 0-.092-.043-.141-.068-.052-.018-.146-.008-.163-.065zm-.551 0c-.02.058-.113.049-.166.066-.047.025-.086.068-.14.068-.05 0-.13-.02-.136-.068-.01-.066.088-.133.15-.133.08-.031.184-.047.259-.005.019.009.036.03.03.05v.02h.003z\"/>","WinRT GATT":"<path d=\"M12 0C6.76 0 3.1484 2.4895 3.1484 12S6.76 24 12 24c5.24 0 8.8516-2.4895 8.8516-12S17.24 0 12 0zm-.7773 1.6816l6.2148 6.2149L13.334 12l4.1035 4.1035-6.2148 6.2149V14.125l-3.418 3.42-1.2422-1.2442L10.8515 12l-4.289-4.3008 1.2422-1.2441 3.418 3.4199V1.6816zm1.748 4.2442v3.9687l1.9844-1.9843-1.9844-1.9844zm0 8.1816v3.9668l1.9844-1.9844-1.9844-1.9824Z\"/>","SQL":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><ellipse cx=\"12\" cy=\"5\" rx=\"8\" ry=\"3\"/><path d=\"M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3\"/></g>","Pseudocódigo":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M8 4H6a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-2M9 9h6M9 15h4\"/></g>","Pascal":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M7 21V3h6a5 5 0 0 1 0 10H7\"/></g>","Smalltalk":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z\"/><path d=\"M8.5 12h.01M12 12h.01M15.5 12h.01\"/></g>","Pharo":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M9 22l1.5-14h3L15 22M8 22h8M10 8V5l2-2 2 2v3M10.8 14h2.4M5 6l3 1M19 6l-3 1\"/></g>","Tkinter":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"3\" width=\"20\" height=\"18\" rx=\"2\"/><path d=\"M2 8h20M6 13h7M6 17h4M15 15h3\"/></g>","PLY":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"4\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/><circle cx=\"12\" cy=\"19\" r=\"2\"/><circle cx=\"19\" cy=\"19\" r=\"2\"/><path d=\"M12 6v11M11 5.5 6 17M13 5.5l5 11.5\"/></g>","unittest":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/><path d=\"m7.5 12.5 3 3 6-7\"/></g>","Playwright":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"4\" width=\"20\" height=\"16\" rx=\"2\"/><path d=\"M2 9h20M10 12.5v5l4.5-2.5z\"/></g>","Win32":"<g fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"2\" y=\"3\" width=\"20\" height=\"18\" rx=\"2\"/><path d=\"M2 8h20M14 5.5h.01M17 5.5h.01M20 5.5h.01M6 12h12v6H6z\"/></g>"};
/* una línea por proyecto para Stack: alcanza para entender qué es sin abrirlo */
const SHORT={"competitor": "API que vigila el catálogo y los precios de un competidor.", "squatgym": "Sistema para un gimnasio con dos sucursales, de los requisitos al código.", "vitales": "Sistema para una residencia geriátrica: fichas médicas, menús y stock.", "idempotency": "API de reservas que no duplica pedidos ni reserva dos veces lo mismo.", "inventario": "Baja el catálogo de una tienda online y muestra qué cambió.", "numa": "Muestra en vivo la RAM y la CPU de cada nodo NUMA.", "openrgb": "Driver Bluetooth para manejar tiras LED desde OpenRGB.", "ld": "Chat que diseña escenas de luz para una tira LED.", "cursada": "Arma la agenda del cuatrimestre leyendo los programas con IA.", "hero": "El shader que dibuja la portada de este sitio.", "kernelflow": "Simula memoria y planificación de procesos, paso a paso.", "bdsql": "Los ejercicios de SQL y álgebra relacional de la materia, verificados.", "listas": "Anima listas enlazadas línea por línea de pseudocódigo.", "ssl": "Lee un JSON de equipos, valida su gramática y lo pasa a HTML.", "conquista": "Juego de trivia por turnos para 16 jugadores, hecho en Pharo.", "aed": "La guía práctica de Algoritmos resuelta en Pascal y C."};
/* Stack: sale de las tecnologías que ya lista cada proyecto, así ninguna queda sin un proyecto que la respalde.
   HIDE saca las que no suman al perfil (siguen en el detalle de su proyecto). MAIN son las que se ven siempre; el resto, detrás de "Ver todas". */
const SAME={"Java 25":"Java","Java 21":"Java"};
const HIDE=new Set(["GLSL","BeautifulSoup","fpdf2","Morphic","Zod","PyInstaller","Testcontainers"]);
const MAIN=new Set(["Python","Java","TypeScript","JavaScript","Rust","C++","SQL","FastAPI","Spring Boot","React","Next.js","PostgreSQL","SQLite","Docker","pytest","Playwright"]);
const KIND=[["Lenguajes","#1f6b4c",["Python","Java","Rust","C++","C","TypeScript","JavaScript","SQL","Pascal","Smalltalk","Pseudocódigo"]],
 ["Frameworks y librerías","#2d5b72",["FastAPI","Spring Boot","React","Next.js","Tkinter","egui","Qt 6","Vercel AI SDK","PyJWT","PLY"]],
 ["Bases de datos","#7d5a17",["PostgreSQL","SQLite","Flyway"]],
 ["Pruebas y entrega","#6a4f3a",["pytest","unittest","Playwright","Docker"]],
 ["Plataformas y APIs","#4b5560",["WebGL2","SVG","Chrome built-in AI","Win32","Linux sysfs","WinRT GATT","Pharo"]]].map(([g,c,l])=>[g,c,l.map(x=>x==="Pseudocódigo"?t(x):x)]);
TICO[t("Pseudocódigo")]=TICO["Pseudocódigo"];
TICO.egui='<g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="18" rx="2"/><path d="M6 9h12M6 15h12"/><circle cx="10" cy="9" r="1.6" fill="currentColor"/><circle cx="15" cy="15" r="1.6" fill="currentColor"/></g>';
const TECH=new Map();for(const p of ALL)for(const s of p.s){const k=SAME[s]||s;if(HIDE.has(k))continue;if(!TECH.has(k))TECH.set(k,[]);TECH.get(k).push(p);}
const byUse=(a,b)=>TECH.get(b).length-TECH.get(a).length||a.localeCompare(b);
/* #t-python, #t-cpp, #t-spring-boot: el nombre sin tildes ni signos, para pasar un enlace ya filtrado */
const tslug=k=>k.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/\+/g,"p").replace(/#/g,"sharp").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const BYSLUG=new Map([...TECH.keys()].map(k=>[tslug(k),k]));
let tech=[...TECH.keys()].sort(byUse)[0],allTech=false;
function stackHTML(){
 const known=new Set(KIND.flatMap(k=>k[2]));
 const groups=KIND.concat([["Otras","#4b5560",[...TECH.keys()].filter(k=>!known.has(k))]]).map(([g,c,l])=>[g,c,l.filter(k=>TECH.has(k)&&(allTech||MAIN.has(k)||k===tech)).sort(byUse)]).filter(g=>g[2].length);
 const ps=TECH.get(tech),cnt=n=>n===1?t("1 proyecto"):tf("{n} proyectos",{n}),name=k=>k==="Pseudocódigo"?t(k):k;
 const rest=[...TECH.keys()].filter(k=>!MAIN.has(k)).length;
 return '<div class="stk"><div class="stkg">'+groups.map(([g,c,l])=>'<div class="stkr" style="--g:'+c+'"><h3>'+t(g)+'</h3><div class="stkc">'+l.map(k=>{const q=TECH.get(k);
  return '<button type="button" data-tech="'+esc(k)+'" aria-pressed="'+(k===tech)+'"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+(TICO[k]||"")+'</svg><span class="k">'+esc(name(k))+'</span><span class="dots" aria-hidden="true">'+q.map(p=>'<i style="--c:'+C[p.node.id]+'"></i>').join("")+'</span><span class="vh">, '+cnt(q.length)+'</span></button>';}).join("")+'</div></div>').join("")+
 '<button type="button" class="stkm" data-alltech aria-expanded="'+allTech+'">'+(allTech?t("Ver solo las principales"):tf("Ver todas ({n} más)",{n:rest}))+'</button></div>'+
 '<div class="stkp" aria-live="polite"><p class="stkh"><b>'+esc(name(tech))+'</b> '+tf(ps.length===1?"en 1 proyecto":"en {n} proyectos",{n:ps.length})+'</p>'+
 ps.map(p=>'<button type="button" class="irow" data-p="'+p.id+'" style="--c:'+C[p.node.id]+'"><span class="t">'+esc(p.t)+'</span><span class="o">'+esc(p.node.name)+'</span><span class="y">'+esc(p.y)+'</span><span class="d">'+esc(t(SHORT[p.id]||p.u||""))+'</span></button>').join("")+
 '<p class="stkn">'+t("Los puntos son proyectos, del color de su nodo.")+'</p>'+
 '<p class="stkl"><button type="button" data-copytech>'+tf("Copiar el enlace a {t}",{t:name(tech)})+'</button> <span>#t-'+tslug(tech)+'</span></p></div></div>';
}
function render(){
 pview.innerHTML=view==="focus"?focusHTML():view==="index"?indexHTML():view==="stack"?stackHTML():mapHTML();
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
function routeT(jump){const k=BYSLUG.get(location.hash.slice(3));if(!k)return;tech=k;if(!MAIN.has(k))allTech=true;view="stack";prev="stack";open=null;render();
 const top=docTop($("#proyectos"));scrollTo({top:top,behavior:RM()||jump?"auto":"smooth"});}
function routeP(jump){if(!$("#proyectos"))return;if(/^#t-/.test(location.hash))return routeT(jump);const m=/^#p-([a-z0-9-]+)$/.exec(location.hash);if(m&&byId(m[1])&&open!==m[1])openP(m[1],jump);}
pview.addEventListener("click",e=>{
 const a=e.target.closest("[data-p]");
 if(a){e.preventDefault();const id=a.dataset.p;
  if(view==="map"){const nid=byId(id).node.id;pulse(nid);setTimeout(()=>openP(id),RM()?0:260);}else openP(id);return;}
 const nb=e.target.closest("[data-node]");if(nb){const n=NODES.find(x=>x.id===nb.dataset.node);openP(n.projects[0].id);return;}
 if(e.target.closest("[data-back]")){setHash(prev==="stack"?"t-"+tslug(tech):"proyectos");vt(()=>{view=prev;open=null;render();});return;}
 const tb=e.target.closest("[data-tech]");if(tb){tech=tb.dataset.tech;setHash("t-"+tslug(tech));render();pview.querySelector('[data-tech="'+CSS.escape(tech)+'"]').focus();return;}
 if(e.target.closest("[data-alltech]")){allTech=!allTech;render();pview.querySelector("[data-alltech]").focus();return;}
 const cb=e.target.closest("[data-copytech]");if(cb){const u=location.origin+location.pathname+"#t-"+tslug(tech);
  const ok=()=>{cb.textContent=t("Enlace copiado");};(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(ok,()=>{cb.textContent=u;});return;}
 const fb=e.target.closest("[data-f]");if(fb){filt=fb.dataset.f;render();pview.querySelector('[data-f="'+filt+'"]').focus();}
});
pview.addEventListener("pointermove",e=>{const c=e.target.closest(".cell");if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px");});
vsw.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.v==="stack")setHash("t-"+tslug(tech));else if(open||/^#t-/.test(location.hash))setHash("proyectos");vt(()=>{view=b.dataset.v;prev=view;open=null;render();});});
render();
addEventListener("hashchange",()=>routeP(false));
if(location.hash)requestAnimationFrame(()=>routeP(true));

/* la portada solo existe en la página principal */
if($("#hero")){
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

/* portada: Sistemas arriba a la izquierda, Backend arriba a la derecha, Facultad abajo a la derecha, Frontend abajo a la izquierda; al bajar, Sistemas y Backend se cruzan */
const OFF=[[-.20,.15],[.17,.21],[.21,-.14],[-.14,-.19]];
/* enlaces de la portada: Backend y Frontend se unen al bajar */
const LW=pr=>[1,1-pr,1,1-pr,1,pr];
/* destino en el mapa: Sistemas arriba a la derecha, Backend arriba a la izquierda, Facultad abajo a la derecha, Frontend abajo a la izquierda */
const TGT=[[1,1],[-1,1],[1,-1],[-1,-1]];
const FS=`#version 300 es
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
addEventListener("themechange",()=>dispatchEvent(new Event("scroll")));
const S={t:0,last:0,raf:0,boot:0,on:true,ptr:null,lean:null,fT:-1,fIdx:-1,fAmt:0,day:0,sp:0,prog:0,tour:0};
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
 for(const n of["t","boot","fidx","famt","day","zm","sp","gk","res","mouse","nd","lw"])U[n]=gl.getUniformLocation(pr,n);
}
function size(){const r=Math.min(devicePixelRatio||1,1.5)*.5;const w=Math.max(1,Math.round(cv.clientWidth*r)),h=Math.max(1,Math.round(cv.clientHeight*r));
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h);}}
/* textos visibles de la portada (nombre, firma y tarjeta del recorrido): ninguna etiqueta de nodo se dibuja encima */
function textZones(){const o=hero.getBoundingClientRect(),z=[];
 const add=(el,op)=>{if(!el||op<.05)return;const r=el.getBoundingClientRect();if(r.width)z.push({l:r.left-o.left,t:r.top-o.top,r:r.right-o.left,b:r.bottom-o.top,op});};
 add(htx,+getComputedStyle(htx).opacity);
 if(hsg)add(hsg,+getComputedStyle(hsg).opacity);
 for(const c of tcards)add(c,+(c.style.getPropertyValue("--o")||0));
 return z;}
/* parte de la etiqueta tapada por un texto visible, de 0 a 1: la etiqueta se apaga en la misma medida */
const box=(X,Y,w,h,s,op)=>({l:X-w*s/2,r:X+w*s/2,t:Y,b:Y+h*s,op});
function covered(X,Y,w,h,s,zones){const W2=w*s/2,l=X-W2,r=X+W2,t=Y,b=Y+h*s,A=Math.max(1,(r-l)*(b-t));let k=0;
 for(const z of zones){const ix=Math.max(0,Math.min(r,z.r)-Math.max(l,z.l)),iy=Math.max(0,Math.min(b,z.b)-Math.max(t,z.t));k=Math.max(k,Math.min(1,ix*iy/A*3)*Math.min(1,z.op*1.5));}
 return k;}
/* recorrido: cada tramo del scroll lleva la cámara de una vista a la siguiente */
function camAt(k,nd,asp){const g=KEYS[k];
 if(g===-1)return fitMap(1,asp);
 if(g===-2)return fitMap(1.3,asp);
 const fm=hero.dataset.fill,side=fm==="glowside"&&HX.gx!=null;
 return[nd[g][0],nd[g][1],asp<1?0:side?HX.gx:-.25*asp,asp<1?.22:fm==="nodedown"?-.29:(fm==="glowdown"||fm==="glowside")&&!side?-.31:.03,asp<1?1.8:2.2];}
/* vista de los 4 nodos: si la firma o la barra no dejan lugar, la cámara sube o achica el rectángulo para que nada tape un nodo ni su etiqueta */
function fitMap(z0,asp){const H=hero.clientHeight;if(!HX.sb)return[0,0,0,0,z0];
 const half=asp<1?.16:.2,m0=asp<1?-.02:0,lab=20+34*(z0-1)+34*(1.18+(z0-1)*.12),top=HX.st,bot=HX.sb-lab,cy=z=>H/2-m0*z*H;
 if(cy(z0)-half*z0*H>=top&&cy(z0)+half*z0*H<=bot)return[0,0,0,0,z0];
 const z=Math.max(.7,Math.min(z0,(bot-top)/(2*half*H))),c=(top+bot)/2;
 return[0,0,0,(H/2-c)/H-m0*z,z];}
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
 else if(pr>0){const A=fitMap(1,asp),e=pr*pr*(3-2*pr);z=1+(A[4]-1)*e;const sy=A[3]*e;nd=nd.map(q=>[q[0]*z,q[1]*z+sy]);}
 const tk=tourKey(),fI=tk.fa>0?KEYS[tk.r]:S.fIdx,fA=tk.fa>0?tk.fa:S.fAmt;
 const sc=1+.18*pr+(z-1)*.12;
 const off=20+34*(z-1);
 const FM=W>700?hero.dataset.fill:"";
 const zones=textZones(),placed=[];
 labEls.forEach((el,i)=>{const on=tk.fa>.5&&i===fI;el.classList.toggle("tf",on);
  const nx=nd[i][0]*H+W/2,ny=H/2-nd[i][1]*H,s1=on?Math.max(sc,1.12):sc;let X=nx,Y=ny+off,op=tk.fa>0&&i!==fI?1-tk.fa:1;
  const a=i===fI&&tk.fa>0&&["nodedown","tagtop","glowdown","glowside","phbtn","phnobtn"].includes(FM)?sm(0,1,tk.fa):0;
  if(a>0){const w=el.offsetWidth*s1,h=el.offsetHeight*s1;let tx,ty;
   if(FM==="nodedown"){tx=nx+30+w/2;ty=ny-h/2;}
   else if(FM==="tagtop"||FM==="glowdown"||FM==="glowside"){tx=HX.x+w/2;ty=Math.max(84,HX.y-h-16);}
   else{tx=HX.x+w/2;ty=FM==="phbtn"?HX.py+(HX.ph-h)/2:HX.py+4;}
   /* la etiqueta no cruza por encima del texto: se apaga en el nodo y se prende en su lugar nuevo */
   if(a<.5)op=1-2*a;else{X=tx;Y=ty;op=2*a-1;}}
  /* tampoco se pisan entre ellas cuando los nodos se cruzan: la que llega después se apaga */
  op*=1-Math.max(covered(X,Y,el.offsetWidth,el.offsetHeight,s1,zones),covered(X,Y,el.offsetWidth,el.offsetHeight,s1,placed));
  if(op>.05)placed.push(box(X,Y,el.offsetWidth,el.offsetHeight,s1,op));
  el.style.transform="translate("+X.toFixed(1)+"px,"+Y.toFixed(1)+"px) translate(-50%,0) scale("+s1+")";el.style.opacity=op<.999?Math.max(0,op).toFixed(3):"";});
 if(!useGL()){
  const bt=S.boot;dotEls.forEach((el,i)=>{el.style.transform="translate("+(nd[i][0]*H+W/2)+"px,"+(H/2-nd[i][1]*H)+"px) scale("+z+")";el.style.opacity=sm(.4+.14*i,.62+.14*i,bt)*(tk.fa>0&&i!==fI?1-.6*tk.fa:1);});return;}
 size();const k=cv.width/W;
 gl.uniform1f(U.t,S.t);gl.uniform1f(U.boot,S.boot);gl.uniform1f(U.fidx,fI);gl.uniform1f(U.famt,fA);gl.uniform1f(U.day,S.day);gl.uniform1f(U.sp,S.sp);gl.uniform1f(U.gk,RM()?0:(S.t*7%1)*61);gl.uniform1f(U.zm,z);
 gl.uniform2f(U.res,cv.width,cv.height);
 gl.uniform2f(U.mouse,S.lean&&pr<.5?S.lean[0]*k:-1,S.lean?(H-S.lean[1])*k:-1);
 gl.uniform2fv(U.nd,new Float32Array(nd.flat()));
 gl.uniform1fv(U.lw,new Float32Array(LW(pr)));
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
 S.sp=sm(.05,.8,S.prog);S.day=document.documentElement.dataset.theme==="dark"?0:S.sp;
 hero.style.setProperty("--day",S.day.toFixed(3));hero.style.setProperty("--sp",S.sp.toFixed(3));
 {const u=S.tour*(KEYS.length-1),tf=sm(.35,.85,u)*(1-sm(KEYS.length-2+.15,KEYS.length-2+.65,u));hero.style.setProperty("--tf",tf.toFixed(3));
  const big=innerWidth>700&&hero.hasAttribute("data-big"),eo=Math.max(1-S.sp*2.4,big?(tf-.5)*2.5:0);
  htx.style.visibility=eo<.04?"hidden":"";hcta.style.visibility=big&&hero.dataset.fill==="phnobtn"&&tf>.5?"hidden":"";}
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
/* vista de los nodos: el nodo enfocado se ubica en el hueco entre el texto y la tarjeta, y su etiqueta sube arriba del nombre */
const htx=$(".htext"),hph=$("#phrase"),hcta=$(".hcta"),HX={x:0,y:0,py:0,ph:0,gx:null,st:0,sb:0},hsg=$(".hsig"),hnv=$(".hnav");
function measureHX(){if(!htx)return;HX.x=htx.offsetLeft;HX.y=hero.clientHeight*.46-htx.offsetHeight/2;HX.py=HX.y+hph.offsetTop;HX.ph=hph.offsetHeight;
 const W=hero.clientWidth,H=hero.clientHeight,R=htx.offsetLeft+htx.offsetWidth,cl=W-htx.offsetLeft-Math.min(390,.4*W);HX.gx=W>700&&cl-R>160?((R+cl)/2-W/2)/H:null;
 HX.sb=0;if(hsg&&getComputedStyle(hsg).display!=="none"){const t=hsg.offsetTop,b=t+hsg.offsetHeight,nb=hnv.offsetTop+hnv.offsetHeight;
  if(t>H/2){HX.st=Math.max(nb,100)+28;HX.sb=t-16;}else{HX.st=Math.max(b,nb)+28;HX.sb=H-70;}}}
measureHX();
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
if(document.fonts)document.fonts.ready.then(()=>{measureHX();onScroll();});
new ResizeObserver(()=>{measureHX();onScroll();}).observe(hero);
onScroll();update();
}

/* cierre: se enciende al entrar, copia el correo y manda la señal */
(function(){
 const box=$("#contacto"),btn=$("#copyM"),st=$("#cstat"),lt=$("#ltime"),MAIL="braianwolkowyski2005@gmail.com";
 if(!box||!box.querySelector(".cnet"))return;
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
 const box=$("#competencias");if(!box)return;const core=box.querySelector(".cmpcore"),sel=core.querySelector(".cmpsel"),lines=[...box.querySelectorAll(".cmplines line")],btns=[...box.querySelectorAll(".cmpb")];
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
 if(box){if(RM())box.classList.add("on");
 new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting)box.classList.add("on");},{threshold:.4}).observe(box);}
 if(!$("#folds"))return;
 const ACAD=[["Desarrollo sobre la plataforma de Claude", [["building-with-the-claude-api", "Building with the Claude API", "2026-07-28", 1], ["claude-platform-101", "Claude Platform 101", "2026-07-28", 0], ["mcp-introduction", "Introduction to Model Context Protocol", "2026-07-29", 0], ["mcp-advanced-topics", "Model Context Protocol: Advanced Topics", "2026-07-29", 1], ["claude-amazon-bedrock", "Claude with Amazon Bedrock", "2026-07-30", 0], ["claude-google-cloud", "Claude on Google Cloud", "2026-07-29", 0]]], ["Claude Code y agentes", [["claude-code-101", "Claude Code 101", "2026-07-27", 0], ["claude-code-in-action", "Claude Code in Action", "2026-07-27", 1], ["agent-skills", "Introduction to agent skills", "2026-07-29", 0], ["subagents", "Introduction to subagents", "2026-07-29", 1]]], ["AI Fluency y uso de Claude", [["ai-fluency-framework-foundations", "AI Fluency: Framework & Foundations", "2026-07-27", 0], ["ai-capabilities-limitations", "AI Capabilities and Limitations", "2026-07-27", 0], ["ai-fluency-builders", "AI Fluency for Builders", "2026-07-27", 0], ["claude-101", "Claude 101", "2026-07-27", 0], ["claude-cowork", "Introduction to Claude Cowork", "2026-07-27", 0], ["ai-fluency-students", "AI Fluency for students", "2026-07-27", 0], ["ai-fluency-small-businesses", "AI Fluency for Small Businesses", "2026-07-27", 0], ["ai-fluency-educators", "AI Fluency for educators", "2026-07-27", 0], ["teaching-ai-fluency", "Teaching AI Fluency", "2026-07-27", 0], ["ai-fluency-nonprofits", "AI Fluency for nonprofits", "2026-07-27", 0]]]];
 const fd=fmtDate,SKC={"building-with-the-claude-api": "https://verify.skilljar.com/c/hode8qkmys8e", "claude-platform-101": "https://verify.skilljar.com/c/pz2vg57pgefr", "mcp-introduction": "https://verify.skilljar.com/c/rfbdvhsya3no", "mcp-advanced-topics": "https://verify.skilljar.com/c/gkug5yywkbnt", "claude-amazon-bedrock": "https://verify.skilljar.com/c/tcz3sxwxmhmc", "claude-google-cloud": "https://verify.skilljar.com/c/7qdg8wppqkpe", "claude-code-101": "https://verify.skilljar.com/c/gmn3sewox3e7", "claude-code-in-action": "https://verify.skilljar.com/c/fdkisc7uuj53", "agent-skills": "https://verify.skilljar.com/c/qsbjsdkmpeiy", "subagents": "https://verify.skilljar.com/c/gjcfozq93njh", "ai-fluency-framework-foundations": "https://verify.skilljar.com/c/2tek5p3me734", "ai-capabilities-limitations": "https://verify.skilljar.com/c/ro8ahd4xqu98", "ai-fluency-builders": "https://verify.skilljar.com/c/ipkq3wbi3udr", "claude-101": "https://verify.skilljar.com/c/4n9hztx8qsqh", "claude-cowork": "https://verify.skilljar.com/c/3dq5hak3tnye", "ai-fluency-students": "https://verify.skilljar.com/c/cp6jeyv8nrpb", "ai-fluency-small-businesses": "https://verify.skilljar.com/c/7xiept9viwf8", "ai-fluency-educators": "https://verify.skilljar.com/c/vgdikmp4qp3y", "teaching-ai-fluency": "https://verify.skilljar.com/c/b4pwferfgg8v", "ai-fluency-nonprofits": "https://verify.skilljar.com/c/gsavjhuez2ss"};
 const vlink=c=>'<a href="'+SKC[c[0]]+'">'+t('Verificar')+'</a>';
 const PILES=[
  {id:"fr",name:"FlyRank AI",c:"#183f31",n:3,cls:"fr",items:[["AI Fluency","2026-10-07","#80550c"],["Backend AI Engineering","2026-10-16","#2f4fa8"],["Front-end AI Engineering","2026-12-07","#6b3a8a"]]},
  {id:"an",name:"Anthropic Academy",c:"#6c9bcf",c2:"#c9c8d9",n:20,img:R0+"academy/building-with-the-claude-api.webp"},
  {id:"aws",name:"AWS Academy",c:"#e3d3a8",n:1,items:[["Generative AI Foundations","12 h, 2026","#b08a2e","https://www.credly.com/badges/45460ab6-fbf3-4e7f-88d4-d617ce499073"]]},
  {id:"inf",name:"Informatorio, Chaco",c:"#c9d6e3",n:2,items:[["Desarrollo Web: Python, Django, SQL, POO y programación funcional","200 h, 2025","#4a6f95","https://campus-informatorio.chaco.gob.ar/mod/customcert/verify_certificate.php?code=8t2eyH3d4r&qrcode=1"],["Introducción a la Programación: HTML, CSS, Git y GitHub","56 h, 2025","#4a6f95","https://campus-informatorio.chaco.gob.ar/mod/customcert/verify_certificate.php?code=xCQI2jhhQb&qrcode=1"]]},
  {id:"ja",name:"Junior Achievement",c:"#e2cdc9",n:1,items:[["Yo puedo programar","16 h, 2023, con Microsoft","#9a5a4e"]]}];
 const folds=$("#folds"),list=$("#clist"),panel=$("#cpanel"),cpt=$("#cpt");let cur="";
 const LABEL={fr:t("Pasantía"),an:"Anthropic Academy",aws:"AWS Academy",inf:"Informatorio, Chaco",ja:"Junior Achievement"};
 const EM={fr:'<span class="em"><i style="--k:#e0a43a"></i><i style="--k:#7d9bff"></i><i style="--k:#c58cf0"></i></span>',an:'<span class="em th" style="background-image:url('+R0+'academy/claude-code-in-action.webp)"></span>',aws:'<span class="em mono">AWS</span>',inf:'<span class="em mono">INF</span>',ja:'<span class="em mono">JA</span>'};
 const COL={fr:"#2c5a46",an:"#5a86b8",aws:"#b8954a",inf:"#6f8eae",ja:"#a87a70"};
 folds.innerHTML=PILES.map(p=>{const img=p.img?'style="background-image:url('+p.img+')"':'';
  return '<button type="button" class="fold" data-pile="'+p.id+'" aria-expanded="false" aria-controls="cpanel" style="--c:'+COL[p.id]+'"><span class="art"><span class="bk"></span>'+(p.n>1?'<span class="pp"></span>':'')+'<span class="pp" '+img+'></span><span class="fr" aria-hidden="true">'+p.n+'</span><span class="lb" aria-hidden="true">'+EM[p.id]+'</span></span><b>'+LABEL[p.id]+'</b><small>'+(p.n===1?t("1 certificado"):tf("{n} certificados",{n:p.n}))+'</small></button>';}).join("");
 function show(id){
  cur=id;folds.querySelectorAll(".fold").forEach(b=>b.setAttribute("aria-expanded",b.dataset.pile===id));
  if(!id){panel.classList.remove("open");return;}
  const p=PILES.find(x=>x.id===id);let h="",i=0;
  if(id==="an"){
   const feat=ACAD.flatMap(g=>g[1]).filter(c=>c[3]);
   h+='<p class="cgroup">'+t('Destacados')+'</p>'+feat.map(c=>'<div class="ctile feat" style="--i:'+(i++)+';--c:#6c9bcf"><a class="th" href="'+R0+'academy/'+c[0]+'.pdf" style="background-image:url('+R0+'academy/'+c[0]+'.webp)" aria-label="'+esc(tf('Certificado de {c}, en PDF',{c:c[1]}))+'"></a><div><b>'+c[1]+'</b><span>'+fd(c[2])+'</span>'+vlink(c)+'</div></div>').join("");
   for(const g of ACAD){const rest=g[1].filter(c=>!c[3]);if(!rest.length)continue;
    h+='<p class="cgroup">'+t(g[0].replace("Desarrollo sobre la plataforma de Claude","Plataforma de Claude"))+'</p>'+rest.map(c=>'<div class="ctile" style="--i:'+(i++)+';--c:#6c9bcf"><b>'+c[1]+'</b><span>'+fd(c[2])+'</span>'+vlink(c)+'</div>').join("");}
  }else{
   h=p.items.map(c=>'<div class="ctile" style="--i:'+(i++)+';--c:'+c[2]+'"><b>'+t(c[0])+'</b><span>'+(id==="fr"?tf('Trayecto completo, {d}',{d:fd(c[1])}):t(c[1]))+'</span>'+(id==="fr"?'<a href="'+R0+'flyrank/#f-cert">'+t('Ver en la pasantía')+'</a>':(c[3]?'<a href="'+c[3]+'">'+t('Verificar')+'</a>':''))+'</div>').join("");
  }
  cpt.textContent=LABEL[id]+(p.n>1?", "+tf("{n} certificados",{n:p.n}):"");
  list.innerHTML=h;list.scrollLeft=0;panel.classList.add("open");
 }
 folds.addEventListener("click",e=>{const b=e.target.closest(".fold");if(b)show(cur===b.dataset.pile?"":b.dataset.pile);});
 $("#cprev").addEventListener("click",()=>list.scrollBy({left:-list.clientWidth*.8,behavior:RM()?"auto":"smooth"}));
 $("#cnext").addEventListener("click",()=>list.scrollBy({left:list.clientWidth*.8,behavior:RM()?"auto":"smooth"}));
 $("#cpx").addEventListener("click",()=>{const f=folds.querySelector('[data-pile="'+cur+'"]');show("");if(f)f.focus();});
 /* #academy, el enlace del CV y del perfil de GitHub, abre la carpeta de Anthropic Academy */
 const academy=jump=>{if(location.hash!=="#academy")return;show("an");const top=docTop($("#certificados"))-70;scrollTo({top,behavior:RM()||jump?"auto":"smooth"});};
 addEventListener("hashchange",()=>academy(false));
 if(location.hash==="#academy")requestAnimationFrame(()=>academy(true));
})();

if($("#lxmini"))$("#lxmini").innerHTML=labSVG("lqh1",false).replace('class="lqsvg"','class="lqsvg lxmap"');

