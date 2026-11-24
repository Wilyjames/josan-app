// ============================================================
//  TAGESBERICHT — LA PORTE DU MODULE (lot A10, 24.11.2026, SUIVI 1065n).
//  Ce que la coque (legacy/App.jsx) et les autres modules prennent du Tagesbericht :
//    · MeinTagesbericht (A5)   — « Mein Tagesbericht », le rapport de la personne (profil principal) ;
//    · TagesberichteTeam (A7)  — « Tagesberichte », les onglets de la Geschäftsführung (sonder.vollzugriff) ;
//    · tout ce que schalter.js (A3) exporte : l'interrupteur `tagesbericht:modul`, le menu, la nav.
//  La coque charge ce fichier À LA DEMANDE (un seul morceau pour les deux écrans) ; elle importe
//  schalter.js en dur, comme projektierung/schalter.js. Clé absente = AUS : aucun écran ne se monte.
//  Les composants sont repris qu'ils soient exportés par défaut ou par leur nom.
// ============================================================
import * as meinModul from "./components/MeinTagesbericht.jsx";
import * as teamModul from "./components/TagesberichteTeam.jsx";
import * as schalterModul from "./schalter.js";

export const MeinTagesbericht = meinModul.MeinTagesbericht || meinModul.default;
export const TagesberichteTeam = teamModul.TagesberichteTeam || teamModul.default;
export * from "./schalter.js";
export const schalter = schalterModul;
