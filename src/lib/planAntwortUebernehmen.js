// ============================================================
//  K07.1 (Cockpit-Test, 30.10.2026) — LA RÉPONSE D'UNE ÉCRITURE NE
//  RECOUVRE PAS UNE SAISIE PLUS RÉCENTE, ET CELLE-CI NE DÉFAIT PAS LE
//  COLLÈGUE.
//
//  Mesuré au staging (Einsatzleiter, KW45) : douze champs d'un Kasten tapés à
//  300 ms d'intervalle, trois perdus sans un mot (aucun à 2,5 s). La réponse
//  de `writeWeekZusammengefuehrt` remplaçait la semaine de l'écran même quand
//  une saisie plus récente attendait déjà dans la file ; la saisie suivante
//  partait de cet état ancien et chassait l'attente (`schreibfile.js`, la
//  dernière valeur gagne).
//
//  Et la réponse ne peut pas non plus être simplement ignorée (K4-Prüfer,
//  #43 6525694388) : elle porte ce que la fusion a pris au COLLÈGUE, et la
//  base de la prochaine fusion (`planBasis`) le porte déjà. Une saisie en
//  attente qui l'ignore serait lue « j'ai effacé le collègue ».
//
//  Règle : la saisie en attente est REBASÉE sur la réponse — fusion à trois
//  voies (base = ce qui est parti, la mienne = ce qui attend, le serveur = la
//  réponse) —, replanifiée dans la file, et c'est elle qui va à l'écran.
// ============================================================
import { planZusammenfuehren } from "./planMerge.js";

/** Ce que la réponse d'une écriture devient. `file` est la Schreibfile.
 *  Rend `{ woche, ersetzt, konflikte }` : la semaine à mettre à l'écran à la place de
 *  `ersetzt` (l'objet que l'écran doit encore montrer pour qu'on la pose). */
export function antwortUmbasieren(tag, gesendet, serverWoche, file) {
  const offen = file && file.offenerWert ? file.offenerWert(tag) : undefined;
  if (!serverWoche || !offen || offen === gesendet) return { woche: serverWoche, ersetzt: gesendet, konflikte: [] };
  const f = planZusammenfuehren(gesendet, offen, serverWoche);
  file.plane(tag, f.ergebnis);
  // K3-Prüfer (#36 6526145987) : un même champ changé des deux côtés, la
  // fusion garde le serveur (`werteFusion`) — le conflit REMONTE à l'écran
  // (W2 ②), jamais tranché en silence.
  return { woche: f.ergebnis, ersetzt: offen, konflikte: f.konflikte || [] };
}
//  FENÊTRE RESTANTE, nommée (K3-Prüfer, même revue) : `updateWeek` planifie
//  DANS un updater de `setData`, que React exécute au rendu. Si la réponse
//  arrive pendant qu'un tel updater attend encore, `offenerWert` ne le voit
//  pas ; il planifiera ensuite une semaine sans le collègue. Quelques
//  millisecondes contre les centaines d'une écriture — non fermée ici.

/** L'écran prend `woche` seulement s'il montre encore `ersetzt` ; sinon il
 *  garde ce qu'il montre (une saisie plus récente, déjà dans la file). */
export function serverWocheUebernehmen(d, tag, ersetzt, woche) {
  if (!d || !d.weeks || !woche) return d;
  const i = d.weeks.findIndex((x) => x && x.tag === tag);
  if (i < 0) return d;
  if (ersetzt && d.weeks[i] !== ersetzt) return d;
  const weeks = d.weeks.slice(); weeks[i] = woche; return { ...d, weeks };
}
