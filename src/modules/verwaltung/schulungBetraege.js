// ============================================================
//  r33 · Etappe 3 — SCHULUNGSKOSTEN SIND BETRÄGE JE PERSON.
//
//  Gemessen im Browser (Demo, Profil Qualitätsmanagement, 27.10.2026): der
//  Reiter „Schulungen“ zeigte jede Zeile mit Mitarbeiter UND Kosten
//  (« SiPO-Auffrischung · Dorian Hellmann · 320,00 € ») und darüber die
//  Summen. Inhaber-Entscheid: QM sieht alles lesend, aber ohne € je Person.
//  Koordinator (Etappe 3, Befund 1): Anzeige, KEINE Rechte-Änderung.
//
//  Wer die Beträge sieht: wer im Reiter schreiben darf (die Verwaltung trägt
//  die Kosten ein und muss sie lesen) ODER das Recht `sonder.verdienst_je_person`
//  trägt (role_permissions über siehtLohnJePerson). Alle anderen lesen Thema,
//  Person, Zeitraum und Zahlungsstand — ohne Euro.
// ============================================================
import { siehtLohnJePerson } from "../../lib/roles.js";

export const SCHULUNG_EURO_VERBORGEN = "Beträge je Person sind für dieses Profil ausgeblendet";

/** @param rolle       das aktive Dispo-Profil
 *  @param wacheFehler der Satz der Schreibwache des Reiters (null = darf schreiben) */
export function zeigtSchulungsEuro(rolle, wacheFehler) {
  if (!wacheFehler) return true;
  return !!rolle && siehtLohnJePerson(rolle);
}
