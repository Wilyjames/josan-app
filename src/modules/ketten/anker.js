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
  "kette.weiter",          // A1 23.12 : la personne choisie, ou le prochain pas, et le saut jusqu'à lui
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

// ============================================================
//  07.10.2026 · LES ANCRES D'UN BLOC DE CHAÎNE POSÉ DANS UN ÉCRAN HÔTE.
//
//  `AufgabenKetteBlock` se monte DANS un écran qui existe déjà (l'AKTE porte
//  la chaîne de l'Audit-Probe et celle du nouveau chantier). Il écrit quatre
//  ancres, et chacune porte le CODE de sa chaîne : deux blocs dans le même
//  écran auraient sinon le même nom, et `querySelector` en prendrait un au
//  hasard — exactement ce que la règle d'unicité interdit.
//
//  POURQUOI ELLES VIVENT ICI ET PAS CHEZ L'HÔTE. Le banc des ancres de la
//  phase C les a trouvées peintes dans l'AKTE et déclarées nulle part. Les
//  inscrire au registre de la phase C aurait été faux : sa forme exige un
//  préfixe d'ÉCRAN, et ces noms sont ceux d'un composant que plusieurs écrans
//  montent. Une prise a UN registre, celui de son composant ; l'hôte ne
//  déclare que SA section (`akte.audit-kette`, `akte.neuer-auftrag-schirm`).
//
//  LE CODE N'EST PAS LIBRE : c'est celui d'une chaîne du catalogue, et il
//  porte des traits bas (`audit_probe`, `neuer_auftrag`). Le nom complet ne
//  suit donc pas la forme `<ecran>.<nom>` des registres d'écran — il a deux
//  points et un trait bas —, et c'est voulu : il nomme un bloc, pas un écran.
// ============================================================

/** Les quatre suffixes d'un bloc de chaîne, après `kette.<code>`. */
export const KETTEN_BLOCK_TEILE = Object.freeze(["block", "oeffnen", "lage", "lage-stumm"]);

/** L'ancre d'un bloc de chaîne, pour un code et un suffixe donnés. Écrite
 *  aussi en clair dans le composant, pour la même raison que
 *  `KETTEN_SCHRITT_ANKER` : le juge du registre lit les sources et n'interpole
 *  pas une constante. Le banc de rendu croise les deux. */
export const kettenBlockAnker = (code, teil) => `kette.${String(code || "")}.${String(teil || "")}`;

/** Vrai pour un nom de la forme `kette.<code>.<suffixe connu>`. Un suffixe
 *  INCONNU rend faux : une ancre neuve posée dans ce composant doit entrer
 *  dans `KETTEN_BLOCK_TEILE`, sinon elle n'est déclarée nulle part. */
export function istKettenBlockAnker(nom) {
  const m = /^kette\.([a-z0-9_]+)\.([a-z-]+)$/.exec(String(nom || ""));
  return !!m && KETTEN_BLOCK_TEILE.includes(m[2]);
}

// ============================================================
//  K3/fn-kette · LES ANCRES DES DEUX GESTES DE PILOTAGE (arrêter la chaîne,
//  reprendre une étape en échec). Posées par `KetteSteuerung`.
// ============================================================
export const KETTEN_STEUER_ANKER = Object.freeze([
  "kette.abbrechen",              // le bouton « Kette abbrechen »
  "kette.abbrechen-grund",        // le champ du motif
  "kette.abbrechen-bestaetigen",  // le « Ja » de la confirmation
  "kette.abbrechen-zurueck",      // le « Nein » de la confirmation
  "kette.fehlgeschlagen",         // le bloc des étapes en échec
  "kette.abgebrochen",            // la mention « abgebrochen, par qui, pourquoi »
  "kette.wiederholen-bestaetigen", // le « Ja » de la reprise d'une étape
  "kette.wiederholen-zurueck",    // le « Nein » de la reprise
]);
/** Le bouton de reprise d'une étape en échec : suivi du code de l'étape. En
 *  clair dans le composant aussi (le juge du registre lit les sources). */
export const KETTEN_WIEDERHOLEN_ANKER = "kette.wiederholen-";
// 11.11.2026 · revue (D-2) : la question de « Zurückziehen ». Le bouton d'une
// étape est suivi de son code (en clair dans le composant, comme ci-dessus).
export const KETTEN_ZURUECK_ANKER = Object.freeze([
  "kette.zurueckziehen-grund", "kette.zurueckziehen-bestaetigen", "kette.zurueckziehen-abbrechen",
]);
// 11.11.2026 · revue (D-1) : la phrase « ne se rouvre pas » sous une chaîne interrompue.
export const KETTEN_ABGEBROCHEN_WEITER_ANKER = "kette.abgebrochen-weiter";
export const KETTEN_ZURUECK_KNOPF_ANKER = "kette.zurueckziehen-";
