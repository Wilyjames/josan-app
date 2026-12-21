// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG, Los B1 — « die Arbeit geht vor » sieht die Zeiterfassung.
//  Derselbe Mechanismus wie lohnSchalter1114.js : app_config.read_from["<Schlüssel>"] = "an"
//  schaltet EIN ; fehlt / anderer Wert = AUS = die Rechnung von heute, auf den Cent.
//   lohn:urlaub_arbeit_mit_ist_1117 — `arbeitsTageVon` (nachweis.js) fragt die Porte D2 (konstatOffen)
//      MIT dem Ist, wie die Paie : eine erfasste Schicht mit offenem Konstat ist ein Arbeitstag — der
//      genehmigte Urlaub dieses Tages wird weder bezahlt noch abgebucht.
//  In einer Bank : lohnEntscheidSetzen(Schlüssel, true|false|null).
// ============================================================
import { lohnEntscheidAn } from "./lohnEntscheide1111.js";

export const LOHN_SCHALTER_1117_B1 = Object.freeze({
  urlaubArbeitMitIst: "lohn:urlaub_arbeit_mit_ist_1117",
});

/** B1 : fragt « die Arbeit geht vor » das Ist ? AUS im Standard. */
export function urlaubArbeitMitIstAn() { return lohnEntscheidAn(LOHN_SCHALTER_1117_B1.urlaubArbeitMitIst); }
