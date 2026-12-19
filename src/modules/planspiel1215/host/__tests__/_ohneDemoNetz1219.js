// ROUGES 19.12 — aide de banc : retire d'une ligne les fragments du lot fix:planspiel_demo_netzverlauf_1219 (appDaten.jsx,
// einstellen/steuerung.js), à l'octet, pour que les gardes de source des lots voisins restent bornées à LEUR lot.
// Le lot lui-même est gardé par demo-netzverlauf-1219.test.js (chaque fragment présent une seule fois).
export const DEMO_NETZ_ERSATZ = Object.freeze([
  [' import { demoNetzVerlaufFuer } from "./demoNetzVerlauf1219.js";   // ROUGES 19.12 : monde de démo, Verlauf inventé et marqué pour la seule Probe (clé AUS)', ""],
  [" || demoNetzVerlaufFuer({ heute })", ""],
  [' import { demoSatz } from "../demoNetzVerlauf1219.js";', ""],
  ['satz: demoSatz(r && (r.satz || r.nein) ? r.satz || r.nein : "", quellenFuer(porten, e.id)), id: e.id, eingabe: e.eingabe, wert };   // ROUGES 19.12 : Verlauf inventé de la démo → phrase marquée (AUS : la même)',
    'satz: r && (r.satz || r.nein) ? r.satz || r.nein : "", id: e.id, eingabe: e.eingabe, wert };'],
]);
export const ohneDemoNetz = (zeile) => DEMO_NETZ_ERSATZ.reduce((x, [neu, alt]) => x.split(neu).join(alt), String(zeile));
