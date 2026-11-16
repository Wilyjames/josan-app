// ============================================================
//  14.11.2026 · P1 P24 (train 41, couloir LE-a ; source QCM K18.25,
//  feat/qcm-los-b2 93dce2926d, Inhaber a) — « Oui, une ligne fixe sous le
//  total et dans l'en-tête de l'export » : das berechnete Brutto ist eine
//  interne Grundlage, keine endgültige Lohnabrechnung (Steuern,
//  Sozialabgaben). Ein Satz, eine Stelle : der Lohn-Schirm (unter der Summe),
//  das PDF und das Excel des Lohn-Monats und der Mitarbeiter-Verlauf lesen ihn
//  hier. Kein Rechenweg ändert sich. Die DATEV-Datei bleibt, wie sie ist : sie
//  ist ein Import-Format, eine Textzeile darin bräche den Import.
//  Interrupteur read_from["lohn:brutto_hinweis"], AUS par défaut : aucune
//  ligne nulle part, comme avant. Fiche : docs/schalter/lohn-brutto-hinweis.md
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const LOHN_BRUTTO_HINWEIS =
  "Berechnetes Brutto: interne Grundlage, keine Lohnabrechnung (ohne Steuern und Sozialabgaben).";

export const BRUTTO_HINWEIS_SCHALTER = "lohn:brutto_hinweis";
export function bruttoHinweisAn() { try { return schalterAn(BRUTTO_HINWEIS_SCHALTER); } catch { return false; } }
