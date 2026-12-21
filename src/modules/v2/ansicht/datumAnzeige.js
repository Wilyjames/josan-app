// ============================================================
//  V2 · ansicht/datumAnzeige.js (compte 2, I146c, 19.12.2026) — la clé fix:datum_anzeige_1219 (AUS) devant la règle d'écran
//  n° 4 du Chef (TT.MM.JJJJ, zeit/anzeigeDatum.js, I158) pour V2Tafel « Stand » et PilotBranche « Gemessen an ».
//  AUS (clé absente, illisible ou ≠ « an ») : la valeur rendue TELLE QUELLE (même référence) → écran identique à l'octet.
//  Fiche : docs/schalter/fix-datum-anzeige-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";   // comme ansicht/tafel/schalter.js (zeit/ reste pur : aucun import hors v2)
import { anzeigeDatum } from "../zeit/anzeigeDatum.js";

export const DATUM_ANZEIGE_SCHALTER = "fix:datum_anzeige_1219";
export const datumAnzeigeAn = () => schalterAn(DATUM_ANZEIGE_SCHALTER);
/** AN : les dates ISO du texte en TT.MM.JJJJ ; AUS : `wert` lui-même. */
export const datumAnzeige = (wert) => (datumAnzeigeAn() ? anzeigeDatum(wert) : wert);
