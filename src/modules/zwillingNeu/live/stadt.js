// LIVE · « In der Stadt ansehen » (ZWILLING-SMART-2 mit JUMEAU-1, 25.12.2026) : läuft der Film, öffnet sich die Stadt ohne Haus an der Minute der Zeile (ein offenes Haus verdeckte ihn) ; sonst das Haus, wie bisher.
import { stadtOeffnen } from "../../planspielFassung/josan/oeffnen.js";
import { filmZielNehmen, filmZielSetzen } from "../../planspielFassung/host/filmZiel.js";
export function inDieStadt(haus, am, { film = filmZielSetzen, auf = stadtOeffnen, vergessen = filmZielNehmen } = {}) {
  const gesetzt = film(am) === true, offen = auf(gesetzt ? null : { haus }); if (gesetzt && offen === false) vergessen(); return offen;   // nicht geöffnet : die Minute bleibt nicht für ein späteres Öffnen liegen
}
