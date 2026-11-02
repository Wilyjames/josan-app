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
  // LOT F (02.10.2026) — la liste des travaux et ses trois niveaux.
  "assistent.auftraege",           // le panneau entier
  "assistent.auftraege.ungelesen", // la liste n'a pas répondu
  "assistent.auftraege.leer",      // lue, et vide
  "assistent.auftraege.wartet",    // ce qui attend depuis la veille (relance)
  "assistent.auftrag",             // une ligne
  "assistent.auftrag.stufe",       // son niveau d'engagement
  "assistent.auftrag.stand",       // son état
  "assistent.auftrag.wer",         // qui l'a confié
  "assistent.auftrag.zeit",        // quand
  "assistent.auftrag.grund",       // pourquoi écarté ou manqué
  "assistent.auftrag.annehmen",    // le oui
  "assistent.auftrag.verwerfen",   // l'écart, qui exige son motif
  // LOT M (02.10.2026) — le retour sous une réponse, et l'indicateur.
  "assistent.rueckmeldung",            // la barre sous une réponse
  "assistent.rueckmeldung.hilfreich",  // oui
  "assistent.rueckmeldung.nicht",      // non
  "assistent.rueckmeldung.dank",       // le mot après le clic
  "assistent.kennzahl",                // l'indicateur
  "assistent.kennzahl.quelle",         // ce qu'il compte : CET appareil
  "assistent.kennzahl.ohne",           // sans échantillon : aucun taux
  // Wortlaut 455 lot C (08.10.2026) — l'onglet « Heute » : le matin, le soir,
  // les ordres permanents (concept V4 §5, V5 SMART V2 §7.2 règle 6).
  "assistent.heute",                   // l'onglet entier
  "assistent.heute.morgen",            // le matin du poste
  "assistent.heute.abend",             // le compte rendu du soir
  "assistent.heute.dauer",             // les ordres permanents
  "assistent.dauer",                   // leur liste
  "assistent.dauer.leer",              // lue, et vide
  "assistent.dauer.faellig",           // ce qui est dû à cette heure
  "assistent.dauer.vorbereiten",       // préparer : la phrase part au fil, le oui attend
  "assistent.dauer.pause",             // pause ou reprise
  "assistent.dauer.beenden",           // fin
  "assistent.dauer.neu",               // le formulaire d'un ordre neuf
  "assistent.dauer.anlegen",           // son bouton
  // Wortlaut 456 ④ — un ordre appelé depuis l'écran, et son retour en arrière.
  "assistent.befehl",                  // la carte de l'ordre dans le fil
  "assistent.befehl.fehlt",            // ce qui lui manque, en clair
  "assistent.befehl.vorschau",         // l'aperçu avant le oui
  "assistent.befehl.ja",               // le oui
  "assistent.befehl.nein",             // le non
  "assistent.befehl.verworfen",        // après le non
  "assistent.befehl.bericht",          // le compte rendu étape par étape
  "assistent.befehl.zurueck-vorschau", // l'aperçu du retour
  "assistent.befehl.zurueck",          // le oui du retour
  "assistent.befehl.zurueck-bericht",  // le compte rendu du retour
  // Wortlaut 455 lots C et F (08.10.2026) — vivaient dans AssistentFrage.jsx
  // sans être déclarées ici ; relevées par le relecteur du LAUF 3 le 08.10.
  "assistent.block",                   // un bloc de la réponse (titre et lignes)
  "assistent.rueckfrage",              // la question en retour sous un geste
]);

/** Le préfixe d'une ancre de geste, suivi de son identifiant. Écrit en
 *  littéral dans le composant (le juge du registre lit les sources). */
export const ASSISTENT_GESTE_ANKER = "assistent.geste-";
