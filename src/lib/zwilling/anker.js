// ============================================================
//  S7 · LES ANCRES DU PANNEAU « MACHBARKEIT PRÜFEN » (clause 232).
//
//  Une seule liste, trois lecteurs : le composant
//  (`src/modules/projekte/components/MachbarkeitPanel.jsx`), le banc de rendu
//  (`src/modules/projekte/__tests__/s7-machbarkeit-kette.test.jsx`) et le
//  registre des écrans (`scripts/v10/register-schirme-p5.mjs` →
//  `src/diagnose/schirme-nach-abbildung.json`). Les recopier ailleurs en
//  ferait une quatrième, qui diverge au premier renommage.
//
//  Forme `<écran>.<zone>[.<geste>]` : aucune ancre ne porte de texte traduit,
//  de chiffre ni de valeur de donnée.
// ============================================================

/** L'ancre que l'HÔTE porte (ProjekteBereich.jsx, fiche d'un projet). */
export const MACHBARKEIT_WIRT_ANKER = "machbarkeit.tor";

/** Les ancres littérales du panneau. Certaines n'existent qu'après le clic
 *  (« pruefen ») : le banc de rendu le dit pour chacune. */
export const MACHBARKEIT_ANKER = Object.freeze([
  "machbarkeit.panel",
  "machbarkeit.anfrage",
  "machbarkeit.pruefen",
  "machbarkeit.simulation",
  "machbarkeit.stand",
  "machbarkeit.tabelle",
  "machbarkeit.optionen",
  "machbarkeit.wirtschaft",
  "machbarkeit.variante",
  "machbarkeit.variante.speichern",
  "machbarkeit.varianten",
]);

/** Les ancres de gabarit : une par ligne rendue, composée à l'exécution. */
export const MACHBARKEIT_ANKER_GABARIT = Object.freeze([
  { praefix: "machbarkeit.zeile-", beispiel: "machbarkeit.zeile-0", was: "une ligne du tableau du §1 (fonction, Matériel, Unterkunft, Wirtschaft)" },
  { praefix: "machbarkeit.option-", beispiel: "machbarkeit.option-A", was: "le bloc d'une option (A, B, C)" },
  { praefix: "machbarkeit.annehmen-", beispiel: "machbarkeit.annehmen-0", was: "le geste « unter Bedingungen annehmen » d'une variante enregistrée — posé seulement pour qui peut accepter (S38)" },
  { praefix: "machbarkeit.verwerfen-", beispiel: "machbarkeit.verwerfen-0", was: "le geste « verwerfen » d'une variante enregistrée" },
]);
