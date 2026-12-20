import { startTopography } from "./topo-gl.js";

// The first message brings the canvas; the rest, the state that topo.js watches in the page.
let topo = null;
onmessage = ({ data }) => {
  if (data.canvas) topo = startTopography(data.canvas, data.colors, data.amplitude);
  else topo?.set(data);
};
