// ============================================================
//  11.11.2026 · mod-verlauf — CE QUE L'ÉCRAN CALCULE, HORS DE L'ÉCRAN.
//
//  Même raison que `csv.js`, `wer.js` et `zaehler.js` : la vue ne montre ses
//  lignes qu'après deux effets asynchrones, et une règle enfermée dans un
//  composant n'a pour preuve possible que « code lu ». Quatre règles sortent
//  ici, chacune avec la faute qu'elle ferme (banc :
//  src/__tests__/mod-verlauf-1111/).
// ============================================================
import { berlinTag } from "../../lib/dates.js";

const jour = /^\d{4}-\d{2}-\d{2}$/;

/** ① LA TUILE « heute ».
 *
 *  Elle comptait `new Date(e.ts).toDateString()` — le jour du POSTE, alors
 *  que chaque ligne et chaque intertitre du même écran sont en heure de
 *  Berlin : une entrée de 23 h 40 comptait pour un jour et s'affichait sous
 *  un autre dès que le poste n'était pas à l'heure allemande.
 *
 *  Et depuis que la lecture se borne à la période montrée (OPT-01), la liste
 *  ne contient plus aujourd'hui quand on regarde un autre jour : la tuile
 *  disait « 0 heute » devant un journal qui en portait trente. Hors de la
 *  période, elle ne SAIT pas — elle rend `null`, et l'écran écrit « — ».
 */
export function heuteZahl(alle, jetzt, spanne = null) {
  if (!jetzt) return 0;
  const heute = berlinTag(new Date(jetzt));
  if (!heute) return 0;
  const von = spanne && jour.test(String(spanne.von || "")) ? spanne.von : "";
  const bis = spanne && jour.test(String(spanne.bis || "")) ? spanne.bis : "";
  if ((von && heute < von) || (bis && heute > bis)) return null;
  let n = 0;
  for (const e of Array.isArray(alle) ? alle : []) if (e && berlinTag(e.ts) === heute) n += 1;
  return n;
}

/** ② LE FILTRE « Bereich » GARDE SON CHOIX VISIBLE.
 *
 *  Les domaines offerts viennent des DONNÉES. Quand la période change et que
 *  le domaine choisi n'y a plus d'entrée, il sortait de la liste : le menu
 *  retombait sur « — wählen — » pendant que le filtre, lui, filtrait
 *  toujours — un journal vide sans rien à l'écran pour dire pourquoi, ni
 *  rien à cliquer pour le défaire. Le domaine choisi reste donc offert.
 */
export function bereichsWahl(domaenen, gewaehlt) {
  const liste = (Array.isArray(domaenen) ? domaenen : []).filter(Boolean);
  const g = String(gewaehlt == null ? "" : gewaehlt);
  return g && !liste.includes(g) ? [...liste, g].sort() : liste;
}

/** ③ UNE ENTRÉE NE S'AFFICHE QU'UNE FOIS.
 *
 *  Fenêtre vive et archive se lisent en deux requêtes : un paquet qui passe
 *  de l'une à l'autre entre les deux se retrouvait dans les DEUX listes, donc
 *  deux fois à l'écran, deux fois dans le CSV, et deux lignes React de même
 *  clé. La première rencontre gagne (la fenêtre vive vient d'abord) ; l'ordre
 *  ne bouge pas ; une entrée sans identifiant n'est jamais écartée.
 */
export function ohneDoppelte(liste) {
  const gesehen = new Set();
  const aus = [];
  for (const e of Array.isArray(liste) ? liste : []) {
    if (!e) continue;
    const id = e.id == null ? "" : String(e.id);
    if (id) { if (gesehen.has(id)) continue; gesehen.add(id); }
    aus.push(e);
  }
  return aus;
}

/** ④ LA CLÉ D'UNE LIGNE — l'identifiant, ou à défaut sa place. */
export function zeilenSchluessel(e, i, j) {
  const id = e && e.id != null ? String(e.id) : "";
  return id || `ohne-id-${i}-${j}`;
}
