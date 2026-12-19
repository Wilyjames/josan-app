// C2-CODIERT-GETESTET (I77) · mutations des 5 bancs recalés sur la pose n (outil : muter.mjs). Attendu : ROUGE pour chacune.
const V = "src/modules/v2";
const B = {
  vgl: `${V}/vergleich/__tests__/vergleich-r11-1219.test.js`, pilot: `${V}/pilot/__tests__/pilot-173-174.test.js`,
  karte: `${V}/ansicht/karte/__tests__/liste-karte-1219.test.jsx`, tafel: `${V}/ansicht/tafel/__tests__/tafel-1219.test.jsx`,
  mao: `${V}/ansicht/maoptionen/__tests__/ma-optionen-1219.test.jsx`,
};
const R = (id, banc, fichier, avant, apres) => ({ id, banc, fichier, avant, apres });
export default [
  R("vgl-app-importe", B.vgl, `${V}/ansicht/pilotprofil/ProfilPilot.jsx`, `import { registerJeProfil } from "../../vergleich/jeProfil.js";`, `import { registerJeProfil } from "../../vergleich/jeProfil.js"; import "../../vergleich/vergleich.js";`),
  R("pilot-frist", B.pilot, "src/modules/signale1216/signalPlan.js", `{ moment: { art: "ereignis" }, frist: { std: 4 }, eigene: true, schalter: "concept:v2_pilot_1219",`, `{ moment: { art: "ereignis" }, frist: { std: 8 }, eigene: true, schalter: "concept:v2_pilot_1219",`),
  R("pilot-cle", B.pilot, "src/modules/signale1216/signalPlan.js", `frist: { std: 4 }, eigene: true, schalter: "concept:v2_pilot_1219",`, `frist: { std: 4 }, eigene: true, schalter: "concept:v2_pilot_1218",`),
  R("karte-aus-knopf", B.karte, `${V}/ansicht/karte/ListeKarte.jsx`, `const AUS = Object.freeze({ an: false, karte: false, knopf: null, ansicht: () => null });`, `const AUS = Object.freeze({ an: false, karte: false, knopf: <b>x</b>, ansicht: () => null });`),
  R("karte-ligne-ajoutee", B.karte, `${V}/ansicht/lage/V2LageVoll.jsx`, `const [dossier, setDossier] = useState(false); const lk = useListeKarte();`, `const [dossier, setDossier] = useState(false);\n  const lk = useListeKarte();`),
  R("tafel-ligne-ajoutee", B.tafel, `${V}/ansicht/V2LageKopf.jsx`, `import { tafelDazu } from "./tafel/tafelHost.jsx";`, `\nimport { tafelDazu } from "./tafel/tafelHost.jsx";`),
  R("tafel-trace", B.tafel, `${V}/ansicht/V2LageKopf.jsx`, `import { V2Dossier } from "./V2Dossier.jsx";`, `import { V2Dossier } from "./V2Dossier.jsx"; /* tafel */`),
  R("mao-ligne-ajoutee", B.mao, `${V}/ansicht/terrain/V2TerrainMa.jsx`, `  return <>{el}<V2TerrainMa {...p} />{maOptionenDazu(p)}</>;`, `  return <>{el}<V2TerrainMa {...p} />\n{maOptionenDazu(p)}</>;`),
  R("mao-maheute", B.mao, "src/modules/ma-design/MaHeute.jsx", `import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";`, `/* maOptionen */ import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";`),
];
