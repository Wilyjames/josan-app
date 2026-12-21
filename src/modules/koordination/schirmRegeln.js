// ============================================================
//  11.11.2026 · mod-koordination — TROIS RÈGLES D'ÉCRAN, PURES.
//
//  Elles vivent ici, hors des composants, pour la raison que ce module répète
//  depuis `klickbar` : une règle qu'on ne peut pas atteindre ne se met pas à
//  l'épreuve — et ce dépôt n'a pas de DOM de banc. L'écran les APPELLE.
// ============================================================
import { istUeberfaellig } from "./logic.js";

/** UNE ÉDITION PARTIELLE NE RENVOIE PAS LA TÂCHE ENTIÈRE (lignes 736 / 894 de
 *  TeamleiterBereich). Cocher une sous-tâche renvoyait `{ ...t }` tel que
 *  l'écran le tenait : sur un écran périmé, statut, Frist, priorité et
 *  organisation reculaient à leur valeur d'avant. On ne nomme que l'id et le
 *  champ qui change ; la règle du module garde le reste (« ce que l'appelant
 *  ne NOMME pas est conservé »), titre et porteur compris. */
export function aufgabeTeil(t, felder = {}) {
  // rev-koordination 3 : SEUL l'id et le champ changé — la porte juge la tâche
  // résultante ; renvoyer titre et porteur périmés les ramenait en arrière.
  return { id: (t || {}).id, ...felder };
}

/** LA TUILE « ÜBERFÄLLIG » FILTRE CE QU'ELLE COMPTE. Son nombre vient de
 *  `istUeberfaellig` (Frist opposable dépassée ET tâche ouverte) ; son filtre
 *  était « Frist ≤ heute », qui montrait aussi les tâches dues aujourd'hui et
 *  celles déjà faites. Même autorité des deux côtés. */
export function nurUeberfaellige(liste, an, now = new Date()) {
  const l = Array.isArray(liste) ? liste : [];
  return an ? l.filter((t) => istUeberfaellig(t, now)) : l;
}

/** « ALLE ANFRAGEN SIND BEANTWORTET » NE SE DIT QUE SI ON A LU. Tant que le
 *  Leitstand charge, ou si sa lecture n'a rien rendu, `kraftstoffOffen` vaut 0
 *  par repli — un inconnu montré comme un fait (n°450).
 *  → "laedt" | "ungemessen" | "beantwortet" | "offen". */
export function anfragenLage({ gelesen = false, laedt = false, kraftstoffOffen = 0, lnOffen = 0 } = {}) {
  if (!gelesen) return laedt ? "laedt" : "ungemessen";
  return kraftstoffOffen === 0 && lnOffen === 0 ? "beantwortet" : "offen";
}

/** PR-gf-c-05 (rev-koordination 1111) — UN GESTE PAR ÉLÉMENT, PAS LA LISTE.
 *  Cocher, ajouter une sous-tâche, joindre une pièce envoyaient la liste entière
 *  tenue par l'écran : deux gestes partis du même instantané (deux clics avant
 *  relecture, deux onglets, GF et Teamleiter) se défaisaient sans erreur.
 *  L'écran envoie le GESTE ; la porte (`todoSpeichern`) l'applique à la tâche
 *  RELUE dans sa file sérielle (`unterGeste`, `dateienGeste`). La coche porte la
 *  valeur VOULUE (pas « inverser ») : la même coche dans deux onglets reste cochée. */
export function aufgabeUnterKreuz(t, u) {
  return { id: (t || {}).id, unteraufgabe: { id: (u || {}).id, erledigt: !(u || {}).erledigt } };
}
export function aufgabeUnterDazu(t, titel) {
  return { id: (t || {}).id, unteraufgabeDazu: { titel } };
}
export function aufgabeDateiDazu(t, d) {
  return { id: (t || {}).id, dateiDazu: { dateiId: (d || {}).dateiId, name: (d || {}).name } };
}
/** La liste qui RÉSULTE : la liste nommée (formulaire) ou celle relue, puis le geste. */
export function unterGeste(t, bisher) {
  const x = t || {};
  let l = Array.isArray(x.unteraufgaben) ? x.unteraufgaben : ((bisher && bisher.unteraufgaben) || []);
  const g = x.unteraufgabe;
  if (g && g.id) l = l.map((u) => (u && u.id === g.id ? { ...u, erledigt: !!g.erledigt } : u));
  if (x.unteraufgabeDazu) l = [...l, { titel: x.unteraufgabeDazu.titel }];
  return l;
}
export function dateienGeste(t, bisher) {
  const x = t || {};
  const l = Array.isArray(x.dateien) ? x.dateien : ((bisher && bisher.dateien) || []);
  const d = x.dateiDazu;
  return d && d.dateiId && !l.some((y) => y && y.dateiId === d.dateiId) ? [...l, d] : l;
}
