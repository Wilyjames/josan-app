// ============================================================
//  UNE DISTANCE, ET SA SOURCE — sortie de l'écran le 02.10 (clause 341).
//
//  CE CODE N'EST PAS NEUF. Il vivait dans `GeoLauf.jsx`, à l'intérieur d'un
//  composant, et il y était le seul endroit de la maison qui sache dire
//  D'OÙ vient un kilomètre. Wilfrid ayant tranché que le relevé fait depuis
//  l'écran Unterkunft s'enregistre (clause 341), il fallait ce même savoir à
//  un second endroit. Deux copies du même fait divergent au premier
//  correctif : il déménage donc ici, et les deux écrans l'appellent.
//
//  POURQUOI IL EXISTE, mot pour mot ce que disait son en-tête d'origine :
//  `lib/geo.js` a un défaut connu. `routeKm` interroge OSRM et, en cas
//  d'échec, retombe SILENCIEUSEMENT sur la distance à vol d'oiseau ×1,3 —
//  puis rend un nombre ordinaire. Les deux sortent du même `return`. Or U4.1
//  dit qu'une distance devinée n'a PAS le droit de départager
//  (`darfRanken(geschaetzt) === false`), et U4.2 exige que chaque case porte
//  sa source. Écrire la matrice avec `distanceKm` y ferait entrer des valeurs
//  `gemessen` dont une partie serait devinée, et le mensonge passerait par la
//  porte d'ÉCRITURE, là où plus personne ne le rattrape.
//
//  IL NE DÉCIDE RIEN. Il rend ce qu'il a obtenu et le nomme ; c'est la porte
//  du dépôt qui écrit, et c'est `darfRanken` qui refuse ensuite à une
//  estimation le droit de classer quelqu'un devant un autre.
//
//  RYTHME. Nominatim tolère un appel par seconde. L'appelant qui en enchaîne
//  (le runner) respecte `GEO_PAUSE_MS` ; celui qui en fait UN sur un clic
//  d'homme n'a rien à cadencer.
// ============================================================
import { DISTANZ_QUELLE, DISTANZ_LAGE } from "./logic.js";
import { geocode, hav } from "../../lib/geo.js";

/** Une distance, ET SA SOURCE. C'est la seule différence avec `distanceKm`,
 *  et c'est toute la différence.
 *
 *  Rend `{ km, quelle, lage }`, ou `{ km: null, grund }` quand une adresse
 *  n'a pas été trouvée — `null` est un inconnu, jamais un zéro. */
export async function holenMitQuelle(strecke) {
  const A = await geocode((strecke || {}).von);
  if (!A) return { km: null, grund: "Startadresse nicht gefunden" };
  const B = await geocode((strecke || {}).nach);
  if (!B) return { km: null, grund: "Zieladresse nicht gefunden" };
  try {
    const r = await fetch("https://router.project-osrm.org/route/v1/driving/"
      + `${A.lon},${A.lat};${B.lon},${B.lat}?overview=false`);
    const j = await r.json();
    if (j && j.routes && j.routes[0]) {
      return { km: Math.round(j.routes[0].distance / 100) / 10,
        quelle: DISTANZ_QUELLE.ROUTE, lage: DISTANZ_LAGE[DISTANZ_QUELLE.ROUTE] };
    }
  } catch { /* on retombe, mais on le DIT */ }
  // Le repli. Il donne un nombre utilisable — il ne donne pas le droit de
  // classer quelqu'un devant un autre, et la case le porte.
  return { km: Math.round(hav(A, B) * 1.3 * 10) / 10,
    quelle: DISTANZ_QUELLE.LUFTLINIE, lage: DISTANZ_LAGE[DISTANZ_QUELLE.LUFTLINIE] };
}

export default holenMitQuelle;
