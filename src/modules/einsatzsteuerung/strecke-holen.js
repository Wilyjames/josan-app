// ============================================================
//  UNE DISTANCE, ET SA SOURCE — sortie de l'écran le 02.10 (clause 341).
//
//  CE CODE N'EST PAS NEUF. Il vivait dans `GeoLauf.jsx`, à l'intérieur d'un
//  composant, et il y était le seul endroit de la maison qui sache dire
//  D'OÙ vient un kilomètre. Proprietaire ayant tranché que le relevé fait depuis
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
import { geocodeMitGrund, hav } from "../../lib/geo.js"; import { adressenServerAn, kartenFrage } from "../../lib/adressenServer1224.js"; import { karteHolen } from "../../lib/kartenRuhe1224.js";

// ============================================================
//  16.10.2026 · BUGS-947 S128-6 — « PAS TROUVE » ET « PAS JOIGNABLE » NE
//  SONT PAS LA MEME REPONSE.
//
//  `geocode` (lib/geo.js) avale TOUT : un `fetch` qui lève, un 429 de
//  Nominatim, un tunnel — tous rendent `null`, exactement comme une adresse
//  qui n'existe pas. `holenMitQuelle` rendait alors `{km:null, grund:
//  "Startadresse nicht gefunden"}`, et `geoTakt` inscrit ce verdict-là
//  `endgueltig: true` (n°174) : la case n'est PLUS JAMAIS redemandée. Une
//  coupure de dix secondes dans un train gelait donc une distance pour de
//  bon, et le kilométrage d'un homme restait « unbekannt » sans que personne
//  ne sache pourquoi.
//
//  CE QUI SE REPARE ICI, dans le périmètre du lot : le cas que cet écran
//  peut CONSTATER — l'appareil se sait hors ligne. On rend alors
//  `{fehler:"netz"}`, le mot que `geoTakt` comprend comme « temporaire, on
//  retentera », et rien ne s'écrit.
//
//  FAIT LE 24.12.2026 : `geocodeMitGrund` rend le motif, et un refus (429, 403,
//  503, délai) rend ici `{fehler:"netz"}`, lui aussi « temporaire ».
//  CE QUI RESTAIT A ROUTER (hors périmètre L10) : `src/lib/geo.js` doit
//  distinguer ses propres échecs. Tant que `geocode` rend `null` pour un
//  429 comme pour une adresse inconnue, un refus de débit en ligne reste
//  indiscernable d'une adresse introuvable. La réparation de fond y est :
//  rendre un `{fehler:"netz"}` (ou lever) quand le `fetch` échoue ou que le
//  statut HTTP n'est pas « ok », au lieu du `catch{}` muet.
// ============================================================
/** L'appareil se sait-il hors ligne ? `navigator.onLine` ne promet pas
 *  l'inverse (en ligne ne veut pas dire joignable), mais quand il dit NON,
 *  c'est un fait : aucune adresse n'a pu être cherchée. */
const ohneNetz = () => typeof navigator !== "undefined" && navigator.onLine === false;

/** Un point ; `null` : les cartes ont répondu, aucune ne le connaît ; `undefined` : une carte n'a pas répondu, on ne sait pas. */
const punktVon = async (adresse) => { const r = await geocodeMitGrund(adresse); return r.punkt || (r.grund && r.grund !== "leer" ? undefined : null); };

/** Une distance, ET SA SOURCE. C'est la seule différence avec `distanceKm`,
 *  et c'est toute la différence.
 *
 *  Rend `{ km, quelle, lage }` ; `{ km: null, grund }` quand une adresse n'a
 *  pas été trouvée — `null` est un inconnu, jamais un zéro ; et
 *  `{ fehler: "netz" }` quand rien n'a pu être demandé, ce qui n'est pas une
 *  réponse et ne doit donc rien écrire (BUGS-947 S128-6, ci-dessus). */
export async function holenMitQuelle(strecke) {
  if (ohneNetz()) return { fehler: "netz" };
  const A = await punktVon((strecke || {}).von);
  if (A === undefined) return { fehler: "netz" };
  if (!A) return ohneNetz() ? { fehler: "netz" } : { km: null, grund: "Startadresse nicht gefunden" };
  const B = await punktVon((strecke || {}).nach);
  if (B === undefined) return { fehler: "netz" };
  if (!B) return ohneNetz() ? { fehler: "netz" } : { km: null, grund: "Zieladresse nicht gefunden" };
  try {
    const r = await (adressenServerAn() ? kartenFrage : karteHolen)("https://router.project-osrm.org/route/v1/driving/"
      + `${A.lon},${A.lat};${B.lon},${B.lat}?overview=false`);
    const j = await r.json();
    if (j && j.routes && j.routes[0] && Number.isFinite(j.routes[0].distance)) {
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
