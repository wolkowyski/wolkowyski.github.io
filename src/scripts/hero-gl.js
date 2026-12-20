/* The drawing of the home page hero (hero.js): the four nodes, their links and the ground, in one shader.
   It only touches the canvas, so it runs in the page or, where WebGL draws in software, in hero-worker.js.
   Throws without WebGL2. */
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

const UNIFORMS = ["t", "boot", "fidx", "famt", "day", "zm", "sp", "gk", "res", "mouse", "nd", "lw"];

/* Returns the function that draws a frame: u holds the canvas size (width, height) and the shader's values. */
export function createHeroRenderer(canvas) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "low-power" });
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
  const uniforms = {};
  for (const n of UNIFORMS) uniforms[n] = gl.getUniformLocation(pr, n);
  return (u) => {
    if (canvas.width !== u.width || canvas.height !== u.height) {
      canvas.width = u.width;
      canvas.height = u.height;
      gl.viewport(0, 0, u.width, u.height);
    }
    for (const n of ["t", "boot", "fidx", "famt", "day", "sp", "gk", "zm"]) gl.uniform1f(uniforms[n], u[n]);
    gl.uniform2f(uniforms.res, u.width, u.height);
    gl.uniform2f(uniforms.mouse, u.mouse[0], u.mouse[1]);
    gl.uniform2fv(uniforms.nd, new Float32Array(u.nd));
    gl.uniform1fv(uniforms.lw, new Float32Array(u.lw));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}
