import { RM } from "./core.js";

/* Topographic lines in the colours given, slowly moving (used on FlyRank, Facultad, the lab page and 404). */
export function TOPO(cv, hex, amp) {
  if (!cv) return;
  let gl = null,
    U = {},
    raf = 0,
    vis = true,
    drawn = false;
  const FST = `#version 300 es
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
  try {
    gl = cv.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
  } catch (e) {
    gl = null;
  }
  if (!gl) return;
  try {
    const mk = (ty, src) => {
      const sh = gl.createShader(ty);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(sh);
      return sh;
    };
    const pg = gl.createProgram();
    gl.attachShader(pg, mk(gl.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
    gl.attachShader(pg, mk(gl.FRAGMENT_SHADER, FST));
    gl.linkProgram(pg);
    if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) throw "link";
    gl.useProgram(pg);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pg, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["res", "t", "dp", "amp", "K"]) U[n] = gl.getUniformLocation(pg, n);
    const setK = () => {
      const dk = document.documentElement.dataset.theme === "dark";
      gl.uniform3fv(
        U.K,
        new Float32Array(
          hex.flatMap((h) =>
            [1, 3, 5].map((i) => {
              const v = parseInt(h.slice(i, i + 2), 16) / 255;
              return dk ? 0.45 + v * 0.55 : v;
            }),
          ),
        ),
      );
      drawn = false;
    };
    setK();
    addEventListener("themechange", setK);
    gl.uniform1f(U.amp, amp);
  } catch (e) {
    gl = null;
    return;
  }
  function size() {
    const r = cv.getBoundingClientRect(),
      d = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, Math.round(r.width * d));
    cv.height = Math.max(1, Math.round(r.height * d));
    gl.uniform1f(U.dp, d);
    drawn = false;
  }
  function loop(now) {
    raf = 0;
    const rm = RM();
    if (!rm || !drawn) {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(U.res, cv.width, cv.height);
      gl.uniform1f(U.t, rm ? 40 : now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      drawn = rm;
    }
    if (vis && !document.hidden) raf = requestAnimationFrame(loop);
  }
  const kick = () => {
    if (!raf && vis && !document.hidden) raf = requestAnimationFrame(loop);
  };
  size();
  if (window.ResizeObserver)
    new ResizeObserver(() => {
      size();
      kick();
    }).observe(cv);
  if (window.IntersectionObserver)
    new IntersectionObserver((es) => {
      vis = es.some((x) => x.isIntersecting);
      kick();
    }).observe(cv);
  document.addEventListener("visibilitychange", kick);
  kick();
}
