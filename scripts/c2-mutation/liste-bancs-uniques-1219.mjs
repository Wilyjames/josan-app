// C2-BANCS-UNIQUES (I90) · mutations des assertions propres à la version B (C2-DEFAUTS-ESSAI-N) retenue. Attendu : ROUGE.
// (Les assertions venues de la version A sont dans liste-codiert-getestet-1219.mjs, rejouée aussi sur cette branche.)
const V = "src/modules/v2";
export default [
  // vergleich : la seule carte de l'app qui importe le module est PilotBranche.jsx (nommée) — retirée ou doublée = rouge
  { id: "vgl-pilotbranche-ajout", banc: `${V}/vergleich/__tests__/vergleich-r11-1219.test.js`, fichier: `${V}/ansicht/terrain/V2TerrainMa.jsx`,
    avant: 'import { V2T_CSS } from "./stil.js";', apres: 'import { V2T_CSS } from "./stil.js"; import { vergleichEcht as _v } from "../../vergleich/echt.js";' },
  // montages : la porte stammDazu posée par 7c62bc90a8 doit rester dans l'hôte
  { id: "montages-stamm-retire", banc: `${V}/ansicht/__tests__/montages-c2-1219.test.jsx`, fichier: `${V}/ansicht/V2LageKopf.jsx`,
    avant: "  return stammDazu(tafelDazu(", apres: "  return ((x) => x)(tafelDazu(" },
  // pilot : le signal au plan doit garder sa clé et son délai
  { id: "pilot-signal-double", banc: `${V}/pilot/__tests__/pilot-173-174.test.js`, fichier: "src/modules/signale1216/signalPlan.js",
    avant: 'T("v2_pilot_anhalten", "V2-Pilot angehalten", null, ["chefin"], "sofort", "Sobald ein Anhaltegrund gezählt ist",',
    apres: 'T("v2_pilot_anhalten", "V2-Pilot angehalten", null, ["chefin", "master"], "sofort", "Sobald ein Anhaltegrund gezählt ist",' },
];
