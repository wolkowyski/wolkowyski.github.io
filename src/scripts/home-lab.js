import { $ } from "./core.js";
import { labSVG } from "./lab-plan.js";

// The home page shows a small copy of the computer lab map.
const box = $("#lxmini");
if (box) box.innerHTML = labSVG("lqh1", false).replace('class="lqsvg"', 'class="lqsvg lxmap"');
