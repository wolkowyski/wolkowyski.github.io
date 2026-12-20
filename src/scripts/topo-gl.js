/* The drawing of topo.js: it only touches the canvas, so it runs the same in a worker (topo-worker.js) or,
   where a canvas cannot move to one, in the page. Returns null without WebGL2, leaving the canvas empty. */
const FRAGMENT_SOURCE = `#version 300 es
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

/* state: width and height in device pixels, dpr, dark, running (on screen and the tab shown), reduced
   (reduced motion: one still frame) and origin (the page's performance.timeOrigin, so the motion keeps
   the page's clock in a worker too) */
export function startTopography(canvas, colors, amplitude) {
  let gl;
  const uniforms = {};
  try {
    gl = canvas.getContext("webgl2", { premultipliedAlpha: true, antialias: false });
    if (!gl) return null;
    const compile = (ty, src) => {
      const sh = gl.createShader(ty);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(sh);
      return sh;
    };
    const program = gl.createProgram();
    gl.attachShader(
      program,
      compile(gl.VERTEX_SHADER, "#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"),
    );
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT_SOURCE));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw "link";
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ["res", "t", "dp", "amp", "K"]) uniforms[n] = gl.getUniformLocation(program, n);
    gl.uniform1f(uniforms.amp, amplitude);
  } catch (e) {
    return null;
  }
  const state = { width: 1, height: 1, dpr: 1, dark: null, running: false, reduced: false, origin: 0 };
  const nextFrame =
    typeof requestAnimationFrame === "function"
      ? requestAnimationFrame
      : (f) => setTimeout(() => f(performance.now()), 16);
  let scheduled = false,
    drawn = false;
  function loop(now) {
    scheduled = false;
    if (!state.running || (state.reduced && drawn)) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uniforms.res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.t, state.reduced ? 40 : (performance.timeOrigin + now - state.origin) / 1000);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    drawn = true;
    scheduled = true;
    nextFrame(loop);
  }
  return {
    set(changes) {
      if ("dark" in changes && changes.dark !== state.dark)
        gl.uniform3fv(
          uniforms.K,
          new Float32Array(
            colors.flatMap((h) =>
              [1, 3, 5].map((i) => {
                const v = parseInt(h.slice(i, i + 2), 16) / 255;
                return changes.dark ? 0.45 + v * 0.55 : v;
              }),
            ),
          ),
        );
      Object.assign(state, changes);
      if (canvas.width !== state.width || canvas.height !== state.height) {
        canvas.width = state.width;
        canvas.height = state.height;
      }
      gl.uniform1f(uniforms.dp, state.dpr);
      drawn = false;
      if (!scheduled && state.running) {
        scheduled = true;
        nextFrame(loop);
      }
    },
  };
}
