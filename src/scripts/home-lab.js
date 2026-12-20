import { $ } from "./core.js";
import { labPlanSvg } from "./lab-plan.js";

// The home page shows a small copy of the computer lab map.
const box = $("#lxmini");
if (box) box.innerHTML = labPlanSvg("lqh1", false).replace('class="lqsvg"', 'class="lqsvg lxmap"');
