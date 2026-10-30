// ============================================================
//  W1-b · G32 (Audit 30.10.2026) — DER SPIEGEL GEHÖRT SEINEM KONTO.
//
//  Befund : Nach einem erlittenen Abgang (Ablauf, Widerruf, 401) blieb
//  `spiegel:*` liegen ; Konto B las dann offline den Wert von A. Bei
//  Schlüsseln, die der Server je Konto zuschneidet (r35, W1-b), sah ein MA so
//  die ganze Fassung einer Disposition.
//
//  Zwei Riegel : AuthGate vergisst den Spiegel nun auch beim erlittenen Abgang
//  (SIGNED_OUT, josan:sitzung-tot), und hier wird der Spiegel mit seinem Konto
//  markiert. Meldet sich ein ANDERES Konto an, ohne dass ein Abgang gesehen
//  wurde (Browser zu, nächster Tag), geht der Spiegel des vorigen, bevor B
//  liest. Gleiches Konto (Neuladen, Token erneuert) : nichts. Noch keine Marke
//  (erster Start nach dem Deploy) : markieren, nichts löschen.
//  `ausstand:*` bleibt immer (Doktrin B, storage.js#spiegelVergessen).
//  Bank : src/__tests__/w1b-spiegel-konto.test.js.
// ============================================================
import { spiegelVergessen, kontoWerteVergessen } from "./storage.js";

export const SPIEGEL_KONTO_KEY = "spiegel-konto";

const standardVergessen = () => { spiegelVergessen(); kontoWerteVergessen(); };

/** Prüft die Marke gegen `uid`. Rend true, wenn der Spiegel eines anderen
 *  Kontos vergessen wurde. Ohne `uid` (Abgang) : nichts — das erledigt
 *  AuthGate. Ohne Speicher : nichts, und kein Fehler. */
export function spiegelKontoPruefen(uid, { speicher = typeof localStorage === "undefined" ? null : localStorage,
  vergessen = standardVergessen } = {}) {
  if (!uid || !speicher) return false;
  let vorher;
  try { vorher = speicher.getItem(SPIEGEL_KONTO_KEY); } catch { return false; }
  if (vorher === uid) return false;
  if (vorher) vergessen();
  try { speicher.setItem(SPIEGEL_KONTO_KEY, uid); } catch { /* kein Disk : die Abgänge löschen weiter */ }
  return !!vorher;
}
