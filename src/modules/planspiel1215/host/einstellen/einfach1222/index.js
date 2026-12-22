// ============================================================
//  EINSTELLEN EINFACH 1222 — LA PORTE pour les autres fenêtres : les réglages d'un lieu, SUR PLACE (contrat, P3).
//  En React :   const lage = lageVon(window.PL_APP);  {lage ? <OrtRegler lage={lage} ort="abl.ersatz" /> : null}
//  Sans React : const ab = ortReglerSetzen(window.PL_APP, knoten, "kat.z1");   … puis ab() quand le nœud s'en va.
//  ort : "g1".."g7" · "bed.<key>" · "prof.<key>" · "proj.<name>" · "abl.<modell>" · "kat.<id>". Rien à régler : rien n'est dessiné.
//  Un seul brouillon pour toute la ville ; rien n'est écrit avant « Übernehmen ». À charger par import(), clé AN seulement.
// ============================================================
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { lageVon } from "./montage.js";
import { OrtRegler } from "./Ort.jsx";

export { lageVon, OrtRegler };
export function ortReglerSetzen(app, knoten, ort, { titel = "Hier einstellen" } = {}) {
  const lage = lageVon(app); if (!lage || !knoten) return () => {};
  const w = createRoot(knoten); w.render(createElement(OrtRegler, { lage, ort, titel }));
  return () => { queueMicrotask(() => w.unmount()); };
}
