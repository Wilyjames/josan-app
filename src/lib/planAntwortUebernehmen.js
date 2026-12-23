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
import { planZusammenfuehren } from "./planMerge.js"; import { konfliktNachziehen, konfliktVerankern } from "./planKonfliktOffen1223.js";

/** Ce que la réponse d'une écriture devient. `file` est la Schreibfile.
 *  Rend `{ woche, ersetzt, konflikte }` : la semaine à mettre à l'écran à la place de
 *  `ersetzt` (l'objet que l'écran doit encore montrer pour qu'on la pose). */
export function antwortUmbasieren(tag, gesendet, serverWoche, file) {
  const offen = file && file.offenerWert ? file.offenerWert(tag) : undefined;
  if (!serverWoche || !offen || offen === gesendet) return { woche: serverWoche, ersetzt: gesendet, konflikte: [] };
  const f = planZusammenfuehren(gesendet, offen, serverWoche);
  file.plane(tag, f.ergebnis);
  merken(tag, f.konflikte || [], f.ergebnis);
  // K3-Prüfer (#36 6526145987) : un même champ changé des deux côtés, la
  // fusion garde le serveur (`werteFusion`) — le conflit REMONTE à l'écran
  // (W2 ②), jamais tranché en silence.
  return { woche: f.ergebnis, ersetzt: offen, konflikte: f.konflikte || [] };
}
//  LES CONFLITS DU REBASAGE RESTENT OUVERTS JUSQU'AU CHOIX (K1-Prüfer, #43
//  6527375865). L'écriture qui suit le rebasage ne voit plus de conflit (la
//  semaine replanifiée porte déjà la valeur du serveur) : sans mémoire, le
//  panneau se refermait et le dépôt ne connaissait pas le chemin (« unbekannter
//  Pfad » au clic). Ils vivent donc ICI, par semaine, jusqu'à ce que
//  l'utilisateur tranche (`umbasierterKonfliktErledigt`) ou ferme le panneau
//  (`umbasierteKonflikteVerwerfen`) ; le dépôt (`planung.js`) et l'écran les
//  lisent par `umbasierteKonflikte`.
const _umbasiert = new Map();   // tag → Map(pfad → conflit)
function merken(tag, liste, woche = null) {
  if (!liste.length) return;
  const m = _umbasiert.get(tag) || new Map();
  for (const k of liste) if (k && k.pfad != null) { konfliktVerankern(k, woche); m.set(k.pfad, k); }
  _umbasiert.set(tag, m);
}
/** K11 23.12.2026 (fix:plan_funkloch_1223) : les conflits d'une écriture qui a attendu le réseau restent ouverts, eux aussi, jusqu'au choix. */
export const konflikteOffenHalten = merken;
/** `liste` (les conflits d'une fusion), complétée des conflits du rebasage
 *  encore ouverts pour ce tag — un même chemin n'y figure qu'une fois. */
export function umbasierteKonflikte(tag, liste = []) {
  const m = _umbasiert.get(tag);
  if (!m || !m.size) return liste;
  const da = new Set(liste.map((x) => x && x.pfad));
  return liste.concat([...m.values()].filter((k) => !da.has(k.pfad)));
}
export function umbasierterKonfliktErledigt(tag, pfad) {
  const m = _umbasiert.get(tag);
  if (m) m.delete(pfad);
}
export function umbasierteKonflikteVerwerfen(tag) { _umbasiert.delete(tag); }

//  FENÊTRE RESTANTE, nommée (K3-Prüfer, même revue) : `updateWeek` planifie
//  DANS un updater de `setData`, que React exécute au rendu. Si la réponse
//  arrive pendant qu'un tel updater attend encore, `offenerWert` ne le voit
//  pas ; il planifiera ensuite une semaine sans le collègue. Quelques
//  millisecondes contre les centaines d'une écriture — non fermée ici.
//  ET L'ÉCRAN NE SE « RÉPARE » PLUS PAR LA RÉPONSE (K1-Prüfer, N2) : si un
//  autre chemin remplace l'objet semaine pendant une écriture (l'écho temps
//  réel quand l'écriture dépasse la fenêtre `kuerzlichGeschrieben` de
//  1600 ms, un rechargement complet), `r.woche` ne revient plus à l'écran ;
//  la semaine montrée vient alors elle-même du serveur. Rare, non fermé ici.

/** L'écran prend `woche` seulement s'il montre encore `ersetzt` ; sinon il
 *  garde ce qu'il montre (une saisie plus récente, déjà dans la file). */
export function serverWocheUebernehmen(d, tag, ersetzt, woche) {
  if (!d || !d.weeks || !woche) return d;
  const i = d.weeks.findIndex((x) => x && x.tag === tag);
  if (i < 0) return d;
  if (ersetzt && d.weeks[i] !== ersetzt) return d;
  const weeks = d.weeks.slice(); weeks[i] = woche; return { ...d, weeks };
}

// ============================================================
//  22.12.2026 (AU-8.2) — UNE PORTE HORS DE LA FILE A ÉCRIT LA SEMAINE : L'ÉCRAN SUIT, LUI AUSSI.
//
//  Mesuré sur la version en service (h93, base inventée) : un collègue passe la Schicht de 07:00 à 09:00, la fenêtre ne
//  l'a pas encore reçu, « Ersatz vorbereiten » → « Ausführen ». La porte fusionne et écrit juste (09:00). Mais l'hôte ne
//  posait que SA case dans la semaine de l'écran, restée à 07:00, et l'enregistrement différé la réécrivait entière :
//  la base de la fusion (`planBasis`) portait déjà 09:00, l'ancien 07:00 y passait pour une saisie. Sans un mot. Pareil
//  au « Zurückziehen », et un Kasten ajouté par le collègue disparaissait de la même façon.
//
//  La règle est celle du haut de ce fichier, pour une écriture qui n'est pas partie de la file : fusion à trois voies
//  (base = `gesendet`, la semaine partie avec le geste ; la mienne = l'écran maintenant ; le serveur = `serverWoche`).
//  Une saisie faite entre-temps reste. Si la file attend encore une valeur, c'est la semaine fusionnée qu'elle écrit ;
//  si elle n'attend rien, rien ne part. Le même champ changé des deux côtés : le serveur reste, le conflit se montre.
//  CE N'EST PAS UN GESTE : ni bandeau « Wirkung dieser Änderung » (son « Rückgängig » remettrait l'heure du collègue
//  en arrière), ni jugement du contrat — l'appelant passe donc par `setData`, pas par `updateWeek`.
// ============================================================
export function wocheNachgezogen(d, tag, gesendet, serverWoche, file) {
  const i = d && d.weeks ? d.weeks.findIndex((x) => x && x.tag === tag) : -1;
  if (i < 0 || !gesendet || !serverWoche) return d;
  const f = planZusammenfuehren(gesendet, d.weeks[i], serverWoche);
  if (file && file.offenerWert && file.offenerWert(tag)) file.plane(tag, f.ergebnis);
  merken(tag, f.konflikte || [], f.ergebnis);
  const weeks = d.weeks.slice(); weeks[i] = f.ergebnis; return { ...d, weeks };
}

/** 23.12.2026 (A1) : une écriture a réussi. Les conflits encore ouverts suivent leur place (planKonfliktOffen1223.js) ; rend ceux dont la place n'existe plus. */
export function konflikteNachziehen(tag, woche, eigene = []) {
  const m = _umbasiert.get(tag), verloren = []; if (!m || !m.size) return verloren;
  const neu = new Map();
  for (const k of m.values()) { const was = konfliktNachziehen(k, woche, eigene); if (was === "offen") neu.set(k.pfad, k); else if (was === "verloren") verloren.push(k); }
  _umbasiert.set(tag, neu); return verloren;
}
/** Ce que l'écran demande pour la semaine montrée : l'écriture d'une AUTRE semaine ne ferme pas sa question. `stand` = { tag, liste } de la dernière réponse. */
export function konflikteDerWoche(stand, tag) { return umbasierteKonflikte(tag, stand && stand.tag === tag ? stand.liste : []); }
