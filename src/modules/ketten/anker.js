// ============================================================
//  LES ANCRES DE « ERSATZ VORBEREITEN » — Wortlaut 232, 268 et 274.
//
//  01.10.2026, mission S3. Le §6 du concept concret (v1) demande un seul écran
//  neuf, et c'est la PRÉVISUALISATION de la chaîne : « Avant le “oui”, le
//  profil voit les étapes, les effets, les autorisations nécessaires et les
//  actions irréversibles » (§10). Tout le reste vit dans les écrans existants.
//
//  CE FICHIER EST À PART POUR LA RAISON DE `nachweisAnker.js` et de
//  `pflichten/anker.js` : `react-refresh/only-export-components` refuse qu'un
//  fichier de composant exporte autre chose qu'un composant. Le composant et le
//  banc CITENT cette liste — une seule liste, deux lecteurs.
//
//  LA FORME D'UN NOM : `kette.<zone ou geste>`, en minuscules, séparée par un
//  point, comme `phasec.*`, `ln.*` et `pflichten.*`. Le préfixe EST la lecture.
//
//  CE QUE CES ANCRES NE SONT PAS. Elles ne sont PAS une entrée au registre des
//  écrans (`src/diagnose/schirme-nach-abbildung.json`). Ce registre déclare par
//  où l'on OUVRE un écran, et l'hôte de celui-ci n'est pas encore câblé :
//  `src/legacy/App.jsx` doit recevoir ses lignes, et elles sont dans le rapport
//  de la mission, mesurées, avant et après. Déclarer une porte que nulle recette
//  ne peut mesurer serait exactement le défaut que le générateur du registre
//  refuse. L'inscription suit la pose des lignes, pas l'inverse.
// ============================================================

/** Les ancres FIXES — celles qui ne dépendent d'aucune étape ni d'aucun
 *  candidat. Les ancres indexées naissent avec leur ligne (voir les préfixes
 *  en dessous) et le banc les mesure à part, sur un monde qui en porte. */
export const KETTEN_ANKER = Object.freeze([
  "kette.vorschau",        // le bloc entier de la prévisualisation
  "kette.kopf",            // le titre, l'absent, le chantier et la date
  "kette.kandidaten",      // la liste des remplaçants possibles, avec leur « Warum »
  "kette.kandidaten-nicht-bewertet", // la ligne qui remplace la liste quand rien n'a répondu
  "kette.gesperrt",        // ce que la porte a écarté, avec ses motifs
  "kette.schritte",        // les six étapes
  "kette.unumkehrbar",     // les gestes qui ne se défont pas, nommés avant le oui
  "kette.eigenes-ja",      // les étapes qui gardent leur propre oui (§16 non tranché)
  "kette.start",           // le bouton « Ersatz bestätigen und Kette starten »
  "kette.stand",           // l'état après exécution, par état
  "kette.dossier",         // la condition de clôture du dossier
  "kette.sichtbarkeit",    // « im Plan, noch nicht bestätigt », avec sa source
]);

/** Le préfixe d'une ancre d'étape, suivi de son code.
 *
 *  IL EST ÉCRIT DEUX FOIS, ET C'EST VOULU. Le composant pose le littéral
 *  (`data-anker={"kette.schritt-" + s.code}`), parce que le juge du registre lit
 *  les SOURCES et ne sait pas interpoler une constante ; cette constante-ci sert
 *  au banc et à qui cherche la convention. Les deux se croisent dans le banc de
 *  rendu : un préfixe changé d'un côté rougit l'autre. */
export const KETTEN_SCHRITT_ANKER = "kette.schritt-";

/** Le préfixe d'une ancre de candidat, suivi de son rang. */
export const KETTEN_KANDIDAT_ANKER = "kette.kandidat-";
