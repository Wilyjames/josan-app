// ============================================================
//  05.09.2026 (KONF2) · S18 — LE CSV DU VERLAUF, SORTI DE L'ÉCRAN.
//
//  POURQUOI CE FICHIER EXISTE. La cellule « les deux lignes exportées :
//  ligne fausse PUIS correction, ordre chronologique » était tenue par
//  quatre lignes vivant DANS `VerlaufView.jsx`, à l'intérieur d'un
//  `csvExport` qu'aucun banc ne peut appeler : la vue ne montre ses données
//  qu'après deux `useEffect` asynchrones, et `renderToStaticMarkup`
//  n'exécute aucun effet. La seule preuve possible était donc « code lu » —
//  et c'est très exactement ce que la confirmation KONF2 a refusé de
//  compter pour vert : « l'ORDRE ligne-à-ligne n'a PAS été recompté ».
//
//  Une promesse qu'aucun banc ne peut exécuter n'est pas une promesse. Les
//  TROIS choses que la cellule décrit — l'en-tête, l'ORDRE, la COLONNE —
//  vivent ici, où on peut les recompter sur le texte du fichier. Le reste
//  (`berlinZeit`, `dLabel`, `personText`, `bezugText`…) ne bouge pas d'un
//  caractère : l'écran continue de rendre ses neuf premières colonnes
//  lui-même et les passe en une seule fonction.
//
//  CE QUE LE RECOMPTE A TROUVÉ, et que le tri d'avant ne tenait pas :
//  `[...gefiltert].sort((a,b) => String(a.ts).localeCompare(String(b.ts)))`
//  est un tri STABLE. Deux entrées portant le MÊME `ts` gardent donc l'ordre
//  d'entrée — c'est-à-dire l'ordre ÉCRAN, le plus récent d'abord. Or le même
//  `ts` à la milliseconde est le cas NORMAL ici : `logEreignis` horodate en
//  `new Date().toISOString()` et sérialise les écritures sur une seule clé ;
//  une ligne et la correction qui la suit de près sortaient donc à l'envers,
//  exactement dans le cas que la cellule nomme. Le départage se fait
//  désormais par l'ordre d'écriture (l'écran rend le plus récent d'abord :
//  à horodatage égal, l'index le plus GRAND est le plus ANCIEN).
// ============================================================
import { tt } from "../../i18n.js";
import { istKorrektur } from "../../lib/konsequenzen.js";

/** Les dix colonnes du fichier. La dixième est celle que S18 a ajoutée :
 *  sans elle, un contrôleur reçoit deux lignes dont rien ne dit que la
 *  première a été démentie et que la seconde la dément. */
export const VERLAUF_CSV_KOPF = ["Zeitpunkt", "Bereich", "Aktion", "Person", "Rolle",
  "Vorher", "Nachher", "Grund", "Bezug", "Richtigstellung"];

/** L'instant d'une entrée, en millisecondes — ou `null` si elle n'en porte
 *  pas de lisible (le journal est append-only : il contient ce que d'anciennes
 *  versions y ont écrit, et une entrée illisible ne doit jamais faire tomber
 *  un export). */
const ms = (e) => {
  const t = Date.parse((e && e.ts) || "");
  return Number.isFinite(t) ? t : null;
};

/**
 * L'ORDRE DU TEMPS, sur une COPIE.
 *
 * L'écran rend le plus récent d'abord — c'est juste pour un journal qu'on
 * parcourt, et faux pour une pièce d'archive qu'on lit de haut en bas.
 * L'ordre AFFICHÉ ne bouge donc pas d'une ligne : le tableau reçu n'est
 * jamais trié en place.
 *
 * À horodatage égal, on rétablit l'ordre d'ÉCRITURE (index décroissant du
 * tableau écran) plutôt que de garder l'ordre d'entrée : sans cela une
 * correction écrite dans la même milliseconde que sa ligne sort avant elle.
 * Une entrée sans horodatage lisible se range à la FIN, jamais au milieu du
 * temps : on ne lui invente pas une place qu'elle n'a pas.
 */
export function chronologisch(eintraege) {
  const paare = (Array.isArray(eintraege) ? eintraege : []).map((e, i) => ({ e, i }));
  paare.sort((a, b) => {
    const ta = ms(a.e), tb = ms(b.e);
    if (ta === null || tb === null) {
      if (ta !== tb) return ta === null ? 1 : -1;
      return b.i - a.i;
    }
    return (ta - tb) || (b.i - a.i);
  });
  return paare.map((x) => x.e);
}

/** La dixième colonne, dans les DEUX sens — la ligne démentie et celle qui
 *  dément. Les deux libellés sont ceux que l'écran affiche déjà (marque de
 *  correction) : aucune chaîne neuve n'entre dans le fichier. */
export function richtigstellungsSpalte(e) {
  if (e && e.korrigiertDurch) return tt("später korrigiert");
  return istKorrektur(e).korrektur ? tt("Korrektur einer früheren Eintragung") : "";
}

const esc = (x) => '"' + String(x == null ? "" : x).replace(/"/g, '""') + '"';

/**
 * Le fichier entier, en texte.
 *
 * `spalten(e)` rend les NEUF premières cellules d'une entrée, telles que
 * l'écran les met en forme (heure de Berlin, nom lisible du domaine et de
 * l'action, personne, rôle traduit, avant/après, motif, référence en clair).
 * La dixième — la marque de Richtigstellung — est ajoutée ici, pour qu'il
 * n'existe qu'UN endroit où elle peut manquer.
 */
export function verlaufCsvText(eintraege, spalten) {
  const zeilen = chronologisch(eintraege).map((e) => {
    const neun = (typeof spalten === "function" ? spalten(e) : []) || [];
    return [...neun.slice(0, 9), richtigstellungsSpalte(e)];
  });
  return [VERLAUF_CSV_KOPF, ...zeilen].map((r) => r.map(esc).join(";")).join("\n");
}
