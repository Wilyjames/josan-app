import { tt } from "../i18n.js";
import { schluesselText } from "./kollisionsText.js";

// N2 écrans (13.12.2026) : le bandeau listait chaque clé TECHNIQUE sans nom allemand (« state:notifstatus »,
// « geo:9c95… ») — en panne de lecture, une vingtaine de lignes de jetons au-dessus de l'écran, à 390 px tout l'écran.
// Les clés que schluesselText ne sait pas nommer ne s'affichent plus : elles se comptent (« weitere Daten (n) ») ;
// au plus QUELLEN_MAX noms, le reste se compte aussi. La liste brute reste dans quelleFehltListe() (Diagnose).
const QUELLEN_MAX = 4;
export function quellenText(keys) {
  const n = new Map(); let ohneName = 0;
  for (const k of keys) { const s = schluesselText(k); if (s.text === s.roh && /[:_]/.test(s.roh)) { ohneName++; continue; } n.set(s.text, (n.get(s.text) || 0) + 1); }
  const namen = [...n].map(([t, z]) => (z > 1 ? t + " (" + z + ")" : t));
  const rest = Math.max(0, namen.length - QUELLEN_MAX) + ohneName;
  const teile = namen.slice(0, QUELLEN_MAX);
  if (rest) teile.push(teile.length ? tt("weitere Daten") + " (" + rest + ")" : tt("Daten") + " (" + rest + ")");
  return teile.join(", ");
}
