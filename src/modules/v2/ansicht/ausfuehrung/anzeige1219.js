// ============================================================
//  V2 · AUSFÜHRUNG · RACCORD I158c (plan 1217, 19.12.2026) — la clé fix:ausfuehrung_anzeige_1219, AUS par défaut.
//  AN : les dates de l'écran d'exécution portent l'année (TT.MM.JJJJ, « 18.12.2026 21:05 ») et une lecture des mesures G3
//  en échec dit « Ergebnis nicht gelesen » (plus « nicht gemessen », qui reste pour « lu, aucune mesure »).
//  AUS : anzeigeOptionen() rend undefined → stand.js reçoit ses défauts, l'écran est identique à l'octet.
//  stand.js reste sans import (banc ausfuehrung-e) : la clé est lue ici. Fiche : docs/schalter/fix-ausfuehrung-anzeige-1219.md.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const AUSFUEHRUNG_ANZEIGE_SCHALTER = "fix:ausfuehrung_anzeige_1219";
export const ausfuehrungAnzeigeAn = (karte = schalterAn) => { try { return karte(AUSFUEHRUNG_ANZEIGE_SCHALTER) === true; } catch { return false; } };

/** Les options de stand.js (dossierZeile, dreiFragen) ; `lesungFehlgeschlagen` = la lecture des mesures a échoué. */
export function anzeigeOptionen(karte = undefined, lesungFehlgeschlagen = false) {
  return ausfuehrungAnzeigeAn(karte) ? { mitJahr: true, messungNichtGelesen: lesungFehlgeschlagen === true } : undefined;
}
