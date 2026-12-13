import { tt } from "../i18n.js";
import { anzeigeText } from "./kollisionsText.js";

// N2 écrans (13.12.2026) : le bandeau listait chaque clé TECHNIQUE sans nom allemand (« state:notifstatus »,
// « geo:9c95… ») — en panne de lecture, une vingtaine de lignes de jetons au-dessus de l'écran, à 390 px tout l'écran.
// Au plus QUELLEN_MAX noms ; la liste brute reste dans quelleFehltListe() (Diagnose).
// Z1 fusion (13.12, règle de la prod PORTE-3 0680c280b0, décision Z1) : chaque nom UNE fois, SANS compteur (« Chat (999) »
// en prod 19:05) ; une clé sans nom de la maison passe par anzeigeText → « Weitere Daten », jamais la clé brute ; au-delà
// de QUELLEN_MAX noms, « Weitere Daten » une fois, sans nombre.
const QUELLEN_MAX = 4;
export function quellenText(keys) {
  const weitere = tt("Weitere Daten");
  const namen = [...new Set((keys || []).map((k) => anzeigeText(k)))];
  const eigene = namen.filter((n) => n !== weitere);
  const teile = eigene.slice(0, QUELLEN_MAX);
  if (eigene.length > QUELLEN_MAX || eigene.length < namen.length) teile.push(weitere);
  return teile.join(", ");
}
