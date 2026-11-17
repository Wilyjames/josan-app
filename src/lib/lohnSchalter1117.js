// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG — die Schalter der Korrekturen dieses Laufs.
//  Derselbe Mechanismus wie lohnSchalter1114.js : app_config.read_from["<Schlüssel>"] = "an"
//  schaltet EIN ; fehlt / anderer Wert = AUS = die Rechnung von heute, auf den Cent.
//   D1 lohn:azk_kette_befund_1117 — die AZK-Kette (azkVormonatAuto, azkJournalFuer) rechnet die
//      Vormonate MIT der Abrechnung des Lohn-Managers (befund), wie der Nachweis des Monats selbst.
//  In einer Bank : lohnEntscheidSetzen(Schlüssel, true|false|null).
// ============================================================
import { lohnEntscheidAn } from "./lohnEntscheide1111.js";

export const LOHN_SCHALTER_1117 = Object.freeze({
  azkKetteBefund: "lohn:azk_kette_befund_1117",
});

/** D1 : liest die AZK-Kette die Abrechnung des Lohn-Managers ? AUS im Standard. */
export function azkKetteBefundAn() { return lohnEntscheidAn(LOHN_SCHALTER_1117.azkKetteBefund); }
