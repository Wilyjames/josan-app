// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG, Los B1e — « die Arbeit geht vor » (Entscheid A, 10.11.2026) gilt auch im Büro.
//  Derselbe Mechanismus wie lohnSchalter1114.js : app_config.read_from["<Schlüssel>"] = "an" schaltet EIN ;
//  fehlt / anderer Wert = AUS = die Rechnung von heute, auf den Cent.
//   lohn:buero_arbeit_vor_urlaub_1117 — der Büro-Schirm, die Statistik und die Photo beim Schließen geben
//      der Büro-Paie die Baustellen-Einsätze : ein genehmigter Urlaubstag mit einer bezahlten Schicht wird
//      im Büro nicht AUCH als Urlaub bezahlt.
//  In einer Bank : lohnEntscheidSetzen(Schlüssel, true|false|null).
// ============================================================
import { lohnEntscheidAn } from "./lohnEntscheide1111.js";

export const LOHN_SCHALTER_1117_B1E = Object.freeze({
  bueroArbeitVorUrlaub: "lohn:buero_arbeit_vor_urlaub_1117",
});

/** B1e : bekommt die Büro-Paie die Einsätze ? AUS im Standard. */
export function bueroArbeitVorUrlaubAn() { return lohnEntscheidAn(LOHN_SCHALTER_1117_B1E.bueroArbeitVorUrlaub); }

/** Die Einsätze für die Büro-Paie : unter dem Schalter die gereichten, sonst keine (wie bisher). */
export function bueroEinsaetzeFuer(einsaetze) { return bueroArbeitVorUrlaubAn() && Array.isArray(einsaetze) ? einsaetze : []; }
