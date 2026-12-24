// ============================================================
//  24.12.2026 · DIE PLATTFORM « SMART + WILY » — LES ONGLETS DE LA BARRE « WILY », dans leur ordre (plan 10-BAU-APP §4.1).
//  Des données seules, sans React : la barre (Kopf.jsx), l'aiguillage (Inhalt.jsx) et les bancs lisent la même liste.
//   · `zahl`   : l'onglet porte un nombre (ce qui est chez la personne aujourd'hui ; ce que Smart propose) ;
//   · `tuer`   : pas de contenu — une porte vers la pilule « Digitaler Zwilling » (stadtTuer.js) ; l'onglet porte le nom de la pilule
//     (ordre du Chef, 24.12.2026) ; son id reste `stadt` ;
//   · `rechts` : discret, à droite de la barre.
//  Les ids qui existaient gardent leur ancre : `assistent.reiter-<id>` (ANKER ci-dessous).
// ============================================================
export const START = "start", GESPRAECH = "gespraech";

export const REITER = Object.freeze([
  Object.freeze({ id: START, label: "Start" }),
  Object.freeze({ id: "heute", label: "Heute", zahl: true }),
  Object.freeze({ id: GESPRAECH, label: "Unterhaltung" }),
  Object.freeze({ id: "smart", label: "Smart", zahl: true }),
  Object.freeze({ id: "stadt", label: "Digitaler Zwilling", tuer: true }),
  Object.freeze({ id: "auftraege", label: "Aufträge" }),
  Object.freeze({ id: "verlauf", label: "Verlauf", rechts: true }),
  Object.freeze({ id: "favoriten", label: "Favoriten", rechts: true }),
]);

/** L'ancre d'un onglet : la même forme que la barre d'hier (`AssistentFrage.jsx`, nav.ja-reiter). */
export const ANKER = (id) => "assistent.reiter-" + id;
