import { createHeroRenderer } from "./hero-gl.js";

// The first message brings the canvas; each of the rest, one frame from hero.js. A frame that arrives while
// the last one is still drawing replaces the one waiting, so a slow draw never builds a queue. The page
// hears back whether the shader can draw: at the start, and when the GPU drops or gives back the context.
let canvas = null,
  renderFrame = null,
  waiting = null;
const nextFrame = self.requestAnimationFrame ? (f) => self.requestAnimationFrame(f) : (f) => setTimeout(f, 16);
function start() {
  try {
    renderFrame = createHeroRenderer(canvas);
    postMessage({ ok: true });
  } catch (error) {
    renderFrame = null;
    postMessage({ ok: false, error: String(error) });
  }
}
function drawWaiting() {
  if (renderFrame) renderFrame(waiting);
  waiting = null;
}
onmessage = ({ data }) => {
  if (!data.canvas) {
    if (!waiting) nextFrame(drawWaiting);
    waiting = data;
    return;
  }
  canvas = data.canvas;
  canvas.addEventListener("contextlost", (e) => {
    e.preventDefault();
    renderFrame = null;
    postMessage({ ok: false });
  });
  canvas.addEventListener("contextrestored", start);
  start();
};
