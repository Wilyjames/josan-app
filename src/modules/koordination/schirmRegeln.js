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
