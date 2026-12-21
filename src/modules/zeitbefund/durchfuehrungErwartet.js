// ============================================================
//  M8.material · nuit 21.11.2026 (n°237 a, OUI de M3 POUR CODER — ulyq). DURCH-1 : le constat de
//  Durchführung posé depuis la Zeiterfassung (`zeitbefundRepository.durchfuehrungSetzen`) ne jugeait
//  ce que l'écran VOYAIT (`erwartet`, REV-ZB-19) que si l'appelant le donnait : sans lui, aucun
//  contrôle, le constat écrasait celui d'un collègue — et ce constat commande la paie.
//
//  Sous la clé NEUVE `zeitbefund:durchfuehrung_erwartet_pflicht_1121` ("an" seul allume) : sans
//  `erwartet`, la porte refuse, rien d'écrit. Clé éteinte (ou carte illisible) : l'app d'hier.
//  Tous les appelants de l'app passent déjà `erwartet` (Zeiterfassung.jsx : la ligne, et le Kasten
//  entier via `kastenDurchfuehrungAuftrag`) — le banc le prouve à la source. La clé reste parce que
//  M3 n'accorde jamais un refus nouveau sans interrupteur, et que des appelants hors app (bancs,
//  outils) appellent encore sans `erwartet`.
//  Fiche : docs/schalter/zeitbefund-durchfuehrung-erwartet-pflicht-1121.md.
//  Banc : src/__tests__/m8-nuit-1121/zeitbefund-durchfuehrung-erwartet.test.js.
//  Fichier à part : repository.js est cité par numéro de ligne.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const DURCHFUEHRUNG_ERWARTET_SCHALTER = "zeitbefund:durchfuehrung_erwartet_pflicht_1121";
export const DURCHFUEHRUNG_OHNE_ERWARTET = "Ohne den gesehenen Stand wird keine Durchführung gesetzt — bitte neu ansehen.";

export function durchfuehrungErwartetPflichtAn() {
  try { return schalterAn(DURCHFUEHRUNG_ERWARTET_SCHALTER) === true; } catch { return false; }
}

/** Le texte du refus, ou "" : clé allumée et `erwartet` absent → refus. */
export function durchfuehrungErwartetFehler(erwartet) {
  return erwartet == null && durchfuehrungErwartetPflichtAn() ? DURCHFUEHRUNG_OHNE_ERWARTET : "";
}
