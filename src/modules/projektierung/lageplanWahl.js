// ============================================================
//  PROJEKTIERUNG · QUEL LAGEPLAN DANS LE PDF : CELUI DU JOUR OU CELUI D'AVANT
//
//  Clé projektierung:lageplan_haus_1117 (schalter.js). Allumée : le Lageplan du
//  17.11.2026. Éteinte (son défaut) : le PDF d'avant, par le code d'avant gardé
//  mot pour mot dans lageplanVorher/. L'écran fait le même choix dans
//  components/ProjektierungBereich.jsx ; il n'y a pas d'autre entrée au Lageplan.
// ============================================================
import { lageplanHausAn } from "./schalter.js";
import * as heute from "./lageplanPdf.js";
import * as vorher from "./lageplanVorher/lageplanPdf.js";

/** Les pages du Lageplan dans un PDF : { lageplanEintraege, lageplanSeiten, lageplanPdf, … }. */
export function lageplanPdfWahl() {
  return lageplanHausAn() ? heute : vorher;
}
