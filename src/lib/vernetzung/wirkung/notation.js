// ============================================================
//  VERNETZUNG V6.notation (17.12.2026, B5) — BRANCHEMENT DU DOMAINE notation : LA BEWERTUNG (3 Abläufe D2, 7 pas).
//  Clé vernetzung:wirkung_notation_1217 ; chargé par lauf.js SEULEMENT sous la clé.
//  AUCUN déclencheur, AUCUN exécuteur : c'est l'évaluation de personnes (Notenvorschlag, Schuldfrage, Stellungnahme) ; la
//  dissection le dit elle-même « bewusst ohne Stufe 4 (Personalbewertung) ». Depuis V6.reprise (LOT 46) : seules les décisions sur une personne restent à 1 (Art. 22 DSGVO).
// ============================================================
import { gesteRegistrieren } from "../gesten.js";
import { zeilenGesten } from "./zeilen.js";
import { NOTATION_REPRISE } from "./notationReprise.js";   // V6.reprise (LOT 46) : le plafond = ce que la porte permet (Art. 22 DSGVO garde les décisions)

export const D = "notation";
const NOTE = "Die Bewertung einer Person trifft nur ein Mensch";

/** [Ablauf, pas, texte, raison] — les Abläufe D2 que nomment les Regler du lot (VERNETZUNG-ZUORDNUNG.json, champ « gestes »). */
const ZEILEN = [
  ["D2.notation.vorschlagEntscheiden", "notation.faktVorschlagen", "Fakt zur Bewertung vorschlagen", NOTE],
  ["D2.notation.vorschlagEntscheiden", "notation.ereignisEntscheiden", "Notenvorschlag entscheiden", NOTE],
  ["D2.notation.vorschlagEntscheiden", "notation.bewertungLoeschen", "Bewertung löschen", NOTE],
  ["D2.notation.schuldfrage", "notation.antwortErfassenFuerMa", "Antwort für den Mitarbeiter erfassen", NOTE],
  ["D2.notation.schuldfrage", "notation.schuldEntscheiden", "Schuldfrage entscheiden", NOTE],
  ["D2.notation.schuldfrage", "notation.stellungnahmeErledigen", "Stellungnahme abschließen", NOTE],
  ["D2.notation.stellungnahmeAnfordern", "notation.stellungnahmeErfassen", "Stellungnahme erfassen und anfordern", NOTE],
];

export const NOTATION_GESTEN = zeilenGesten("nt", ZEILEN, NOTATION_REPRISE);
export const NOTATION_AUSLOESER = Object.freeze([]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  for (const g of NOTATION_GESTEN) gesteRegistrieren(g);
}
