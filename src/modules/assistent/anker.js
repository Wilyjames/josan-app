// ============================================================
//  LES ANCRES DU JOSAN-ASSISTENT — S8 · 01.10.2026 (Wortlaut 268, 274).
//
//  À PART DU COMPOSANT pour la raison de `ketten/anker.js` :
//  `react-refresh/only-export-components` refuse qu'un fichier de composant
//  exporte autre chose qu'un composant. Le composant et le banc CITENT cette
//  liste : une seule liste, deux lecteurs.
//
//  LA FORME D'UN NOM : `assistent.<zone ou geste>`, minuscules, comme
//  `kette.*`, `phasec.*`, `pflichten.*`.
//
//  CE QU'ELLES NE SONT PAS ENCORE : une entrée au registre des écrans
//  (`src/diagnose/schirme-nach-abbildung.json`). Ce registre déclare par où
//  l'on OUVRE un écran, et les deux hôtes (le Wochenplan de la Disposition,
//  la Mappe du Mitarbeiter) ne sont pas encore câblés dans `App.jsx` : leurs
//  lignes sont au rapport de la mission. L'inscription suit la pose des
//  lignes, pas l'inverse : une porte déclarée que nulle recette ne peut
//  mesurer est exactement le défaut que le générateur refuse.
// ============================================================

export const ASSISTENT_ANKER = Object.freeze([
  "assistent.feld",          // le bloc entier : champ, réponse, gestes
  "assistent.eingabe",       // le champ de la question
  "assistent.fragen",        // le bouton « Fragen »
  "assistent.antwort",       // la réponse en phrases
  "assistent.praezisierung", // la question de précision
  "assistent.refus",         // le refus nommé, avec sa sortie
  "assistent.satz",          // une phrase de la réponse
  "assistent.quelle",        // la source d'une phrase
  "assistent.grenze",        // une phrase de limite
  "assistent.gesten",        // la rangée des gestes
  "assistent.ergebnis",      // le résultat d'un geste exécuté
]);

/** Le préfixe d'une ancre de geste, suivi de son identifiant. Écrit en
 *  littéral dans le composant (le juge du registre lit les sources). */
export const ASSISTENT_GESTE_ANKER = "assistent.geste-";
