// A4, 25.12.2026 — EIN NEUER AUFTRAG IST KEINE ANTWORT AUF DIE KARTE DAVOR. Fehlte einer Karte noch das Projekt, wurde aus « Lernpunkt für Modellingen: Funkgeräte laden » der Wert dieser Karte. PUR.
import { tafelSatz } from "./auftragTafel1225.js"; import { hausProfil } from "./auftragTafelHaus1225.js"; import { txt } from "../handelnBueroHilfe.js";
/** Unterkunft, Fahrgemeinschaft, Projekte : vier Wörter oder mehr, eine Zeile der Tafel, und eine andere Karte als die offene. */
export function neuerAuftragHaus(q, { welt, kontext, jetzt, ordre, offen = null }) {
  if (!hausProfil((kontext || {}).drole) || txt(q).split(/\s+/u).length < 3) return false; const t = tafelSatz(q, { welt, kontext, jetzt }); return !!t && !(offen && offen.buero && offen.buero.id === t.id) && ordre(t.satz) === true;
}
