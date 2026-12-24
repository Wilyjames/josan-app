// 11.11.2026 · M1.c-kraft — la phrase d'en-tête du Leitstand, sortie du JSX pour être comptée au singulier
// (« 1 Belege offen », « 1 Rückzahlungen offen ») et pour avoir un banc.
import { leerSatz, QUELLE } from "../../lib/planUngelesen.js";
export function leitstandKopfSatz({ offen = 0, belege = 0, zuordnung = 0, rueck = 0 }, tt) {
  return [
    offen ? `${offen} ${tt(offen === 1 ? "neue Anfrage" : "neue Anfragen")}` : "",
    belege ? `${belege} ${tt(belege === 1 ? "Beleg offen" : "Belege offen")}` : "",
    zuordnung ? `${zuordnung} ${tt("zuzuordnen")}` : "",
    rueck ? `${rueck} ${tt(rueck === 1 ? "Rückzahlung offen" : "Rückzahlungen offen")}` : "",
  ].filter(Boolean).join(" · ") || tt(leerSatz("Alles erledigt.", QUELLE.kraftstoff));
}
