// ============================================================
//  24.12.2026 · Lohn-Lektüre (Los 4) — klare Absagen, wenn dasselbe Geld ein zweites Mal bewegt würde.
//  Nur Sätze und reine Prüfungen : hier wird nichts geschrieben. Eigene Datei, weil repository.js nach Zeilen zitiert wird.
//  Jede Absage sagt, was zu tun ist. Bänke : __tests__/paie-1224-*.test.js
// ============================================================
export const SCHULD_STATT_ZAHLUNG_TEXT = "Dieser Vorschuss ist schon als fehlendes Geld auf dem Konto gebucht. Bitte zuerst beim Tankbeleg „Buchung zurücknehmen“, dann hier „Zurückgezahlt“.";

/** Freigabe korrigieren, obwohl der Vorschuss schon entschieden ist : null oder der Satz. `stand` = vorschussAbgeschlossen(S, tx). */
export function freigabeSperrText(S, tx, stand) {
  if (!stand) return null;
  const rz = ((S && S.rueckzahlungen) || []).filter((r) => r && r.anfrageId === tx.anfrageId);
  if (rz.some((r) => r.status === "offen")) return "Dieser Vorschuss ist schon zurückgefordert. Die Freigabe bleibt, wie sie ist. Bitte die offene Forderung unter „Rückzahlungen“ erledigen.";
  if (rz.some((r) => r.status === "erledigt")) return "Die Rückzahlung zu diesem Vorschuss ist schon erledigt. Die Freigabe bleibt, wie sie ist. Es ist nichts mehr zu tun.";
  return "Dieser Vorschuss ist schon als fehlendes Geld auf dem Konto gebucht. Bitte zuerst beim Tankbeleg „Buchung zurücknehmen“, dann die Freigabe korrigieren.";
}
export const WIEDER_OEFFNEN_SCHULD_TEXT = "Dieser Vorschuss ist als fehlendes Geld auf dem Konto gebucht. Bitte zuerst beim Tankbeleg „Buchung zurücknehmen“, dann die Rückzahlung wieder öffnen.";
export const AUSNAHME_NICHTS_OFFEN_TEXT = "Der Betrag steht schon ganz auf dem Kraftstoff-Konto. Es gibt nichts zurückzuzahlen, eine Ausnahme ist nicht nötig.";

/** « Beleg ablehnen » : die Beleg-Differenz am Konto gehört zur Forderung ; sie zurückzubuchen ließe einen Teil des Geldes offen. */
export const ablehnenSperrText = (stand, verbucht) => (stand && +verbucht < 0
  ? "Dieser Vorschuss ist schon zurückgefordert. Der Beleg kann nicht mehr abgelehnt werden. Bitte den Beleg stattdessen prüfen: Am Konto ändert sich dabei nichts." : null);
