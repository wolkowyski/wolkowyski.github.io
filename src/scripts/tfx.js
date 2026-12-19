import { prefersReducedMotion } from "./core.js";
import { AREAS } from "./projects-data.js";

/* A living current between the nodes: an aurora of colours behind and strands with lights travelling through the gaps. */
export const nodeCurrent = (function () {
  let topo = null,
    canvas = null,
    ctx = null,
    gl = null,
    program = null,
    uniforms = {},
    raf = 0,
    visible = true,
    W = 0,
    H = 0,
    dpr = 1;
  const PAD = 28,
    AREA_IDS = ["be", "sy", "un", "fe"];
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const RGB = {};
  for (const n of AREAS) RGB[n.id] = rgb(n.color);
  const rgbaOf = (k, a) => "rgba(" + RGB[k].join(",") + "," + a + ")";
  const FRAGMENT_SOURCE = `#version 300 es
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
  function resize() {
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
  }
  function rects() {
    const o = topo.getBoundingClientRect(),
      R = {};
    for (const k of AREA_IDS) {
      const n = topo.querySelector("#n-" + k);
      if (!n) return null;
      const b = n.getBoundingClientRect();
      R[k] = { x: b.left - o.left + PAD, y: b.top - o.top + PAD, w: b.width, h: b.height };
    }
    return R;
  }
  function initGL(c) {
    try {
      gl = c.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
    } catch (e) {
      gl = null;
    }
    if (!gl) return false;
    try {
      const mk = (ty, src) => {
        const sh = gl.createShader(ty);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(sh);
        return sh;
      };
      program = gl.createProgram();
      gl.attachShader(
        program,
        mk(gl.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"),
      );
      gl.attachShader(program, mk(gl.FRAGMENT_SHADER, FRAGMENT_SOURCE));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw "link";
      gl.useProgram(program);
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(program, "a");
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      for (const n of ["res", "t", "dp", "R", "K"]) uniforms[n] = gl.getUniformLocation(program, n);
      gl.uniform3fv(uniforms.K, new Float32Array(AREA_IDS.flatMap((k) => RGB[k].map((v) => v / 255))));
      return true;
    } catch (e) {
      gl = null;
      return false;
    }
  }
  function draw(time) {
    const boxes = rects();
    if (!boxes || !W) return;
    if (gl) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.res, canvas.width, canvas.height);
      gl.uniform1f(uniforms.t, time / 1000);
      gl.uniform1f(uniforms.dp, dpr);
      gl.uniform4fv(
        uniforms.R,
        new Float32Array(
          AREA_IDS.flatMap((k) => [boxes[k].x * dpr, boxes[k].y * dpr, boxes[k].w * dpr, boxes[k].h * dpr]),
        ),
      );
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return;
    }
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    let i = 0;
    for (const k of AREA_IDS) {
      const r = boxes[k],
        sz = Math.max(r.w, r.h);
      for (let j = 0; j < 2; j++) {
        const ph = i * 1.7 + j * 2.9,
          x = r.x + r.w / 2 + Math.cos(time * 0.00018 + ph) * r.w * 0.34,
          y = r.y + r.h / 2 + Math.sin(time * 0.00023 + ph * 1.3) * r.h * 0.3;
        const g = ctx.createRadialGradient(x, y, 0, x, y, sz * (0.55 + 0.12 * Math.sin(time * 0.0004 + ph)));
        g.addColorStop(0, rgbaOf(k, 0.2));
        g.addColorStop(1, rgbaOf(k, 0));
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }
      i++;
    }
  }
  function loop(time) {
    raf = 0;
    if (!topo || !topo.isConnected) return;
    draw(time);
    if (!prefersReducedMotion() && visible && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function kick() {
    if (!raf && topo && topo.isConnected) raf = requestAnimationFrame(loop);
  }
  let resizeObserver = null,
    intersectionObserver = null;
  function attach(el) {
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    if (gl) {
      const x = gl.getExtension("WEBGL_lose_context");
      x?.loseContext();
    }
    topo = el;
    canvas = el && el.querySelector(".topofx");
    gl = null;
    ctx = null;
    if (!canvas) {
      topo = null;
      return;
    }
    if (!initGL(canvas)) ctx = canvas.getContext ? canvas.getContext("2d") : null;
    if (gl) {
      const me = canvas;
      me.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        if (canvas === me) gl = null;
      });
    }
    if (!gl && !ctx) {
      topo = null;
      return;
    }
    el.classList.add("fx");
    resize();
    if (window.ResizeObserver) {
      resizeObserver?.disconnect();
      resizeObserver = new ResizeObserver(() => {
        resize();
        kick();
      });
      resizeObserver.observe(el);
    }
    if (window.IntersectionObserver) {
      intersectionObserver?.disconnect();
      intersectionObserver = new IntersectionObserver((es) => {
        visible = es[0].isIntersecting;
        kick();
      });
      intersectionObserver.observe(el);
    }
    kick();
  }
  document.addEventListener("visibilitychange", kick);
  return { attach, kick };
})();
