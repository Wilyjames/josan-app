// ============================================================
//  08.10.2026 — WORTLAUT 473, LOT H2 : LES SONDES LISENT LA LISTE DE LA MAISON.
//
//  Clause 459 : toute liste de choix de l'app est une JosanWahl
//  (src/modules/gemeinsam/JosanWahl.jsx), jamais un <select> natif. Son ancre
//  data-anker est posée sur le BOUTON (.jw-knopf) et ses options n'existent
//  dans le DOM que feuille ouverte (.jw-blatt [role=option]). Les sondes
//  écrites avant lisaient `[...select.options]` : sur le bouton, `.options`
//  vaut undefined et la recette tombait en BLOCKED « introuvable » alors que
//  l'écran était là.
//
//  ------------------------------------------------------------
//  08.10.2026, PLUS TARD DANS LA JOURNÉE — CE FICHIER N'EST PLUS QU'UNE PORTE.
//
//  Sa loi vit maintenant dans `./_hauswahl.mjs`, le sélecteur partagé du
//  LAUF 3, et pour trois raisons mesurées :
//   ① LA FEUILLE SE CHERCHAIT PAR `.jw-blatt` TOUT COURT. La feuille vit
//     dans `body` (clause 511), hors de l'enveloppe du bouton : un
//     `document.querySelector(".jw-blatt")` ramasse la feuille d'une AUTRE
//     liste restée ouverte, et le clic pose une valeur dans un autre champ
//     sans que rien ne le dise. `_hauswahl` la cherche par
//     `<ancre>.blatt`, sinon par l'`aria-controls` du bouton OUVERT (le
//     composant ne pose cet attribut qu'à l'ouverture), et NOMME la voie
//     employée.
//   ② LA FEUILLE ÉTAIT SUPPOSÉE, PAS ATTENDUE : 250 ms de sommeil fixe
//     rendent vrai un jour et faux le jour où la machine est chargée
//     ([[le-chargement-se-paie-avant-la-montre]]). `_hauswahl` l'attend, et
//     il RELIT le choix sur le bouton après le clic : un clic qui part n'est
//     pas un choix qui tient.
//   ③ LE VERDICT NE DISAIT PAS À QUELLE FORME IL AVAIT PARLÉ. Une recette
//     verte ne distinguait pas « posé sur le `<select>` natif » de « cliqué
//     dans la feuille de la maison » — et le jour où un écran repasse d'une
//     forme à l'autre, personne ne l'aurait appris de la mesure.
//
//  LES NEUF SONDES QUI IMPORTENT `wahlSetzen`/`wahlOptionen` ne changent pas
//  d'une lettre : les deux fonctions gardent exactement leur signature et la
//  forme de leur résultat ({ ok, text } / { ok:false, grund, optionen }, et
//  [{ wert, text }]). Elles gagnent seulement `art`, et la justesse.
//  Le code NEUF appelle `_hauswahl.mjs` directement : il y trouve le rang,
//  les fragments multiples, la relecture du choix et le verdict nommé.
// ============================================================
import { waehlen, wahlOptionenLesen } from "./_hauswahl.mjs";

/** Les options d'une liste (`sel` vise le bouton à ancre, l'enveloppe .jw, ou
 *  un `<select>` ; une ancre nue est acceptée aussi).
 *  Rend `[{ wert, text, gesperrt }]` — `wert` vaut null sur une JosanWahl,
 *  puisque la feuille ne porte pas la valeur de ses options — ou null quand
 *  rien n'est trouvé, comme avant. */
export async function wahlOptionen(page, sel) {
  const r = await wahlOptionenLesen(page, sel);
  return r.ok ? r.optionen : null;
}

/** Choisit l'option dont le texte CONTIENT `teil` (ou, si `teil` est un
 *  nombre, l'option de ce rang).
 *  Rend `{ ok, text, art }` ou `{ ok:false, grund, optionen, art }`. */
export async function wahlSetzen(page, sel, teil) {
  const r = await waehlen(page, null, sel, teil);
  if (r.ok) return { ok: true, text: r.text, art: r.art, treffer: r.treffer };
  return { ok: false, grund: r.grund, optionen: r.optionen || undefined, art: r.art || null };
}
