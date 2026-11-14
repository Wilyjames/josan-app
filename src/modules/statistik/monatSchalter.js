// ============================================================
//  Train 41, couloir C2a — les interrupteurs de l'écran « Monat & Statistik »
//  (statistik/MonatView.jsx), lus par le lecteur PUR de la carte
//  (lib/schalterKarte.js : sans lecteur posé ou en cas d'échec, AUS).
//  Dans un module à part : MonatView ne déclare aucun nom de haut niveau
//  (règle du banc T36 E1 : un nom libre vient d'App.jsx ou d'un import).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";

export const MONAT_IST_H_SCHALTER = "statistik:monat_ist_h";        // F2 (BA-07 F9) : la colonne « Ist h »
export const QUARTAL_SPRUNG_SCHALTER = "statistik:quartal_sprung";  // GF-06 : le Quartal (même clé que le saut d'App.jsx)

export function monatIstAn() { try { return schalterAn(MONAT_IST_H_SCHALTER); } catch { return false; } }
export function quartalSprungAn() { try { return schalterAn(QUARTAL_SPRUNG_SCHALTER); } catch { return false; } }
