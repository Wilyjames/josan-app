// ============================================================
//  24.12.2026 · Lohn-Lektüre (Los 4) — IST DER LOHN DIESER PERSON FREIGEGEBEN ? Vier Antworten statt zwei.
//   · « frei »      : freigegeben ;
//   · « offen »     : gelesen, nicht freigegeben ;
//   · « ungelesen » : Netz, Sitzung oder Server ohne Antwort ;
//   · « verdeckt »  : das Konto darf state:lohnfreigabe nicht lesen (20261113433000 : lohn.select). Der Server antwortet dann
//     200 und leer, wie bei « gibt es nicht » (app_state_eigen_lesen → null) — bisher galt das als « nicht freigegeben ».
//  Kein Recht ändert sich : nur bei leerer Antwort fragt die App den Server, ob sie lesen darf (lib/leseAbgelehnt.js).
// ============================================================
import { sGet, istTeamModus, DEMO } from "../../lib/storage.js";
import { darfLesen } from "../../lib/leseAbgelehnt.js";

const KEY = "state:lohnfreigabe";   // = lohn/repository.js#LOHN_FREIGABE_KEY

export async function lohnFreigabeStand(monat, maId, frage = darfLesen) {
  const aus = {}; let alle;
  try { alle = await sGet(KEY, null, aus); } catch { return "ungelesen"; }
  const f = alle && alle[`${String(monat || "").slice(0, 7)}|${String(maId == null ? "" : maId).trim()}`];
  if (f && f.status === "freigegeben") return "frei";
  if (aus.gefallen) return "ungelesen";
  if (alle == null && !DEMO && istTeamModus()) { const ja = await frage(KEY); return ja === true ? "offen" : ja === false ? "verdeckt" : "ungelesen"; }
  return "offen";
}

export const FREIGABE_UNGELESEN_TEXT = "Die Lohn-Freigabe konnte nicht gelesen werden. Es wurde nichts geändert. Bitte neu laden und noch einmal versuchen.";

/** Eine schon gebuchte Lohnzeile zurücknehmen : null oder der Satz der Absage. */
export async function lohnzeileZurueckSperre(monat, maId, frage) {
  const stand = await lohnFreigabeStand(monat, maId, frage), m = String(monat || "").slice(0, 7);
  if (stand === "frei") return `Der Lohn ${m} ist für diese Person schon freigegeben. Bitte zuerst im Lohn die „Freigabe zurücknehmen“, dann hier noch einmal versuchen.`;
  if (stand === "verdeckt") return `Du darfst die Lohn-Freigabe nicht lesen. Der Betrag steht im Lohn ${m}. Bitte jemanden mit Lohn- und Kraftstoff-Recht (Geschäftsführung), das zu machen.`;
  return stand === "ungelesen" ? FREIGABE_UNGELESEN_TEXT : null;
}

/** Eine neue Lohnzeile buchen : freigegeben heißt « nächster Monat » (wie bisher) ; nur eine fehlende Lesung sagt ab.
 *  `konto` : der Betrag steht schon als Schuld am Konto (Lohnabzug) — sonst ist es eine Rückzahlung. */
export function lohnzeileNeuText(stand, konto = false) {
  if (stand === "verdeckt") return konto
    ? "Du darfst die Lohn-Freigabe nicht lesen. Diesen Abzug bestätigt bitte das Lohnbüro."
    : "Du darfst die Lohn-Freigabe nicht lesen. Bitte „Nicht zurückgezahlt → fehlendes Geld“ wählen: Der Betrag steht dann auf dem Kraftstoff-Konto, und das Lohnbüro zieht ihn ab.";
  return stand === "ungelesen" ? FREIGABE_UNGELESEN_TEXT : null;
}
export const lohnzeileNeuSperre = async (monat, maId, konto = false, frage) => lohnzeileNeuText(await lohnFreigabeStand(monat, maId, frage), konto);
