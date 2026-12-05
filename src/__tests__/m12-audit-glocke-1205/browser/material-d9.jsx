// M12 lot 3 · D9 — scène : le VRAI MaterialModulKopf, données inventées, aucun réseau. La carte vient de sessionStorage.
// window.__segs reçoit chaque setSeg ; window.__merken = matZielMerken (comme App.jsx l.4735 après l'import).
import { createElement, useState } from "react";
import { createRoot } from "react-dom/client";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { matZielMerken } from "../../../modules/material/matZiel.js";
import MaterialModulKopf from "../../../modules/material/components/MaterialModulKopf.jsx";

const karte = JSON.parse(sessionStorage.getItem("karte") || "{}");
schalterLeserSetzen(() => karte);
window.__segs = [];
window.__merken = matZielMerken;
if (new URLSearchParams(location.search).get("vorher") === "1") window.__vorher = matZielMerken({ view: "material", matSeg: "miete" });
function Szene() {
  const [seg, setSegRoh] = useState("woche");
  const setSeg = (s) => { window.__segs.push(s); setSegRoh(s); };
  return createElement("div", { "data-seg": seg }, createElement(MaterialModulKopf, { seg, setSeg, mat: { miete: [], inventar: [], rueckgaben: [] }, engpass: [], total: 0, week: null, weeks: [] }));
}
createRoot(document.getElementById("root")).render(createElement(Szene));
window.__fertig = true;
