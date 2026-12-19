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
  "machbarkeit.option-A",
  "machbarkeit.option-B",
  "machbarkeit.option-C",
  "machbarkeit.wirtschaft",
  "machbarkeit.variante",
  "machbarkeit.variante.speichern",
  "machbarkeit.varianten",
]);

/** Les ancres de gabarit : une par ligne rendue, composée à l'exécution. */
export const MACHBARKEIT_ANKER_GABARIT = Object.freeze([
  { praefix: "machbarkeit.zeile-", beispiel: "machbarkeit.zeile-0", was: "eine Zeile der Tabelle aus §1 (Funktion, Material, Unterkunft, Wirtschaft)" },
  { praefix: "machbarkeit.annehmen-", beispiel: "machbarkeit.annehmen-0", was: "die Geste « unter Bedingungen annehmen » einer gespeicherten Variante — nur für Profile, die annehmen dürfen (S38)" },
  { praefix: "machbarkeit.verwerfen-", beispiel: "machbarkeit.verwerfen-0", was: "die Geste « verwerfen » einer gespeicherten Variante" },
  // SIM5, 22.10.2026 : le champ « Funktion je Schicht » de l'Anfrage est une
  // JosanWahl, donc un bouton et une feuille, pas un <select> ; et son <label>
  // couvre aussi l'Anzahl. Sans ancre, l'étape S025 ne pouvait renseigner les
  // fonctions que par un libellé traduit, qui change de langue.
  { praefix: "machbarkeit.funktion-", beispiel: "machbarkeit.funktion-0", was: "das Feld « Funktion je Schicht » einer Zeile der Anfrage; Zeile 0 besteht ab dem Öffnen, « ➕ Funktion » fügt die nächsten hinzu" },
]);
