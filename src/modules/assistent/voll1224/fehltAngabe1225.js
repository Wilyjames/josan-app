// MA-1 25.12.2026 — EINE ANGABE FEHLT, NICHT DAS NETZ. Der trainierte Leser öffnet eine Karte auch für einen Satz, den die Regel der Karte nicht kennt (« piet umplanen von montag auf mittwoch ») ;
// las die Karte ihn dann nicht, stand dort « Das ist gerade nicht gelesen », als fehlte die Verbindung (21 von 482 Karten im Prüfstand). Jetzt sagt sie, was sie braucht, mit einem Satz, den sie sicher liest.
const BEISPIEL = {
  po_ein: "Plane Max Muster am Montag in Hanau ein", po_tag: "Verschieb die Schicht in Hanau von Montag auf Mittwoch", po_person_tag: "Verschieb Max Muster von Montag auf Mittwoch", po_zeit: "Verschieb die Schicht in Hanau am Montag auf 7:00 bis 15:00 Uhr",
  po_person_zeit: "Max Muster arbeitet am Montag nur bis 13 Uhr", po_dazu: "Max Muster braucht am Montag jemand dazu", po_funktion: "Ändere die Funktion von Max Muster am Montag auf Sakra", po_frei: "Nimm Max Muster am Montag aus dem Plan", po_ersatz: "Such einen Ersatz für Max Muster am Montag",
  "kt-start": "Bereite den Abschluss der Baustelle Hanau vor", fz_tausch: "Gib Max Muster ein anderes Fahrzeug", person_feld: "Ändere die Telefonnummer von Max Muster auf 0170 0000000",
};
/** Ein Lesefehler im Satz (« Cannot read properties of null », Safari « null is not an object ») ; ein gefallenes Netz (« Failed to fetch », « Load failed ») ist keiner. */
export const angabeFehlt = (err) => err instanceof TypeError && /\bof\s+(?:null|undefined)\b|(?:null|undefined)\s+is\s+not\b|\bis\s+not\s+iterable\b/u.test(String(err.message));
export const angabeText = (id) => `Mir fehlt noch eine Angabe, oder ich lese den Satz nicht ganz. Es wird nichts geändert. ${BEISPIEL[id] ? `Zum Beispiel: ${BEISPIEL[id]}` : "Sag ihn bitte noch einmal, mit wer, wo und wann."}`;

const TAG = "(?:am\\s+|den\\s+|dem\\s+|vom\\s+)?((?:heute|übermorgen|morgen|(?:mon|diens|donners|frei|sams|sonn)tag|mittwoch|sonnabend)|\\d{1,2}\\.\\d{1,2}\\.(?:\\d{4})?)(?![\\p{L}\\d])", MITTE = "[\\s,]+(?:(?:wird|kommt|jetzt|lieber|doch|besser|sondern|auf|nach|erst|dafür)\\s+)+";
const WEIT = [new RegExp(`(?:^|\\s)von\\s+${TAG}\\s+(?:auf|zu|nach)\\s+${TAG}`, "iu"), new RegExp(`(?:^|\\s)(?:nicht|statt)\\s+${TAG}${MITTE}${TAG}`, "iu"), new RegExp(`(?:^|\\s)${TAG}${MITTE}${TAG}`, "iu")];
/** « Piet Schicht Donnerstag jetzt Mittwoch », « nicht Montag, sondern Dienstag » → [« Donnerstag », « Mittwoch »]. Nur für eine Karte, die schon « Tag verlegen » heißt ; bei drei Tagen lieber nichts. */
export function vonAufWeit(satz) {
  const s = String(satz || ""); if ([...s.matchAll(new RegExp(`(?:^|[\\s,])${TAG}`, "giu"))].length !== 2) return null; for (const re of WEIT) { const m = re.exec(s); if (m) return [m[1], m[2]]; } return null;
}
