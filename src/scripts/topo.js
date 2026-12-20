import { prefersReducedMotion, reducedMotionQuery } from "./core.js";
import { startTopography } from "./topo-gl.js";

/* Topographic lines in the colours given, slowly moving (used on FlyRank, Facultad, the lab page and 404).
   They are drawn in a worker: where WebGL has no GPU and draws in software, the page would otherwise read
   every frame back on its main thread and stop answering. This side only says what the drawing needs. */
export function drawTopography(canvas, colors, amplitude) {
  if (!canvas) return;
  let send;
  if (canvas.transferControlToOffscreen && window.Worker) {
    const offscreen = canvas.transferControlToOffscreen();
    const worker = new Worker(new URL("./topo-worker.js", import.meta.url), { type: "module" });
    worker.postMessage({ canvas: offscreen, colors, amplitude }, [offscreen]);
    send = (changes) => worker.postMessage(changes);
  } else {
    const topo = startTopography(canvas, colors, amplitude);
    if (!topo) return;
    send = topo.set;
  }
  let visible = true;
  const size = () => {
    const r = canvas.getBoundingClientRect(),
      dpr = Math.min(2, window.devicePixelRatio || 1);
    return { width: Math.max(1, Math.round(r.width * dpr)), height: Math.max(1, Math.round(r.height * dpr)), dpr };
  };
  const state = () => ({
    running: visible && !document.hidden,
    reduced: prefersReducedMotion(),
    dark: document.documentElement.dataset.theme === "dark",
  });
  send({ ...size(), ...state(), origin: performance.timeOrigin });
  if (window.ResizeObserver) new ResizeObserver(() => send(size())).observe(canvas);
  if (window.IntersectionObserver)
    new IntersectionObserver((es) => {
      visible = es.some((x) => x.isIntersecting);
      send(state());
    }).observe(canvas);
  for (const [target, type] of [
    [document, "visibilitychange"],
    [window, "themechange"],
    [reducedMotionQuery, "change"],
  ])
    target.addEventListener(type, () => send(state()));
}
