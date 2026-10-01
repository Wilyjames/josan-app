// ============================================================
//  Module `pflichten` — la LECTURE de couverture, et rien d'autre.
//
//  01.10.2026, mission S1. Le calcul vit dans `src/lib/pflichten/` (pur,
//  lisible par un banc sans DOM) ; ce module ne porte que l'écran et ses
//  ancres. Aucun écran NEUF n'est ouvert : `PflichtenDeckung` se monte dans un
//  écran existant, sous la Funktions-Lage du dossier du Mitarbeiter.
// ============================================================
export { default as PflichtenDeckung } from "./components/PflichtenDeckung.jsx";
export { PFLICHTEN_ANKER, PFLICHTEN_ZEILE_ANKER, PFLICHTEN_GESTE_ANKER } from "./anker.js";
