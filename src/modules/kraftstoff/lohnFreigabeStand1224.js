// ============================================================
//  24.12.2026 · Lohn-Lektüre (Los 4) — IST DER LOHN DIESER PERSON FREIGEGEBEN ? Drei Antworten statt zwei.
//   · « frei » : freigegeben · « offen » : nicht freigegeben · « ungelesen » : Netz, Sitzung oder keine Auskunft.
//  Darf das Konto state:lohnfreigabe nicht lesen (20261113433000 : lohn.select), antwortet der Server 200 und leer, wie bei
//  « gibt es nicht ». Dann fragt die App ihn beim Speichern nur ja oder nein (lohn_freigegeben_frage, 20261224003700) :
//  kein Betrag, kein Datum, kein Name. Ist die Funktion noch nicht gesetzt, gilt das Verhalten von bisher (« offen »).
//  Kein Recht ändert sich.
// ============================================================
import { sGet, istTeamModus, DEMO } from "../../lib/storage.js";
import { darfLesen } from "../../lib/leseAbgelehnt.js";

const KEY = "state:lohnfreigabe";   // = lohn/repository.js#LOHN_FREIGABE_KEY
const FEHLT = (error, status) => error.code === "PGRST202" || error.code === "42883" || status === 404;

/** Ja oder nein vom Server ; null = « das sage ich dir nicht » oder unlesbar, also nicht gelesen. */
async function serverFrage(monat, maId) {
  try {
    const { supabase } = await import("../../supabase.js");
    const { data, error, status } = await supabase.rpc("lohn_freigegeben_frage", { p_monat: monat, p_ma_id: maId });
    if (error) return FEHLT(error, status) ? "offen" : "ungelesen";
    return data === true ? "frei" : data === false ? "offen" : "ungelesen";
  } catch { return "ungelesen"; }
}

export async function lohnFreigabeStand(monat, maId) {
  const m = String(monat || "").slice(0, 7), id = String(maId == null ? "" : maId).trim(), aus = {}; let alle;
  try { alle = await sGet(KEY, null, aus); } catch { return "ungelesen"; }
  const f = alle && alle[`${m}|${id}`];
  if (f && f.status === "freigegeben") return "frei";
  if (aus.gefallen) return "ungelesen";
  if (alle == null && !DEMO && istTeamModus()) { const ja = await darfLesen(KEY); return ja === true ? "offen" : ja === false ? serverFrage(m, id) : "ungelesen"; }
  return "offen";
}

export const FREIGABE_UNGELESEN_TEXT = "Die Lohn-Freigabe konnte nicht gelesen werden. Es wurde nichts geändert. Bitte neu laden und noch einmal versuchen.";
/** Der Fehler einer Absage ; am `code` erkennt der Schirm « freigegeben » und bietet den anderen Weg an. */
export const lohnSperrFehler = (text) => Object.assign(new Error(text), text === FREIGABE_UNGELESEN_TEXT ? {} : { code: "LOHN_FREIGEGEBEN" });

/** Eine schon gebuchte Lohnzeile zurücknehmen : null oder der Satz der Absage. */
export async function lohnzeileZurueckSperre(monat, maId) {
  const stand = await lohnFreigabeStand(monat, maId);
  if (stand === "frei") return `Der Lohn ${String(monat || "").slice(0, 7)} ist für diese Person schon freigegeben. Bitte zuerst im Lohn die „Freigabe zurücknehmen“, dann hier noch einmal versuchen.`;
  return stand === "ungelesen" ? FREIGABE_UNGELESEN_TEXT : null;
}

/** Eine neue Lohnzeile im Monat `monat` buchen (dem Monat, in den sie wirklich kommt : wer lesen darf, hat freigegebene Monate
 *  schon übersprungen). `konto` : der Betrag steht schon als Schuld am Konto (Lohnabzug) — sonst ist es eine Rückzahlung. */
export async function lohnzeileNeuSperre(monat, maId, konto = false) {
  const stand = await lohnFreigabeStand(monat, maId);
  if (stand === "frei") return `Der Lohn ${String(monat || "").slice(0, 7)} ist schon freigegeben. Es wurde nichts gebucht. ` + (konto
    ? "Bitte das Lohnbüro bitten, diesen Abzug zu bestätigen."
    : "Bitte „Nicht zurückgezahlt → fehlendes Geld“ wählen: Der Betrag steht dann auf dem Kraftstoff-Konto, und das Lohnbüro zieht ihn später ab.");
  return stand === "ungelesen" ? FREIGABE_UNGELESEN_TEXT : null;
}
