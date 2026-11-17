// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG, Los A1 (Grund) — DER ALTE EDITOR « + FEIERTAG » SCHREIBT ERST DEN KALENDER DES JAHRES.
//  Der alte Editor (Stammdaten › Zuschläge, legacy/App.jsx#ZuschlagConfig) hängte EIN Datum an `sd.zuschlaege.feiertage`.
//  `feiertageFuerJahr` (lib/lohn.js) liest ein Jahr, das ein Datum der Liste trägt, NUR noch aus der Liste : alle
//  Feiertage des Kalenders dieses Jahres erloschen (FZ = 0 an Neujahr, Karfreitag, Weihnachten …).
//  Die neue Tür (lib/feiertagListe.js#feiertagHinzufuegen) schreibt beim ersten Eingriff in ein Jahr dessen Kalender mit.
//  Unter dem Schalter tut der alte Editor dasselbe : Kalender des Jahres (falls das Jahr noch nicht geschrieben ist) + der Tag.
//  Schalter lohn:feiertag_alteditor_kalender_1117 (app_config.read_from = "an") ; AUS = die Schreibung von heute.
// ============================================================
import { feiertageFuerJahr } from "../../lib/lohn.js";
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";

export const FEIERTAG_ALTEDITOR_SCHALTER = "lohn:feiertag_alteditor_kalender_1117";

/** Die Stammdaten nach « + Feiertag » im alten Editor. `Z` = die Zuschläge, wie der Editor sie hält ; `d` = « YYYY-MM-DD ». */
export function altEditorFeiertagDazu(sd, Z, d) {
  const eigene = (Z && Z.feiertage) || [];
  if (!lohnEntscheidAn(FEIERTAG_ALTEDITOR_SCHALTER)) return { ...sd, zuschlaege: { ...Z, feiertage: [...eigene, d].sort() } };
  const basis = feiertageFuerJahr(eigene, Number(String(d).slice(0, 4)), { ...sd, zuschlaege: Z });   // Jahr schon geschrieben : die Liste ; sonst Liste + Kalender
  return { ...sd, zuschlaege: { ...Z, feiertage: [...new Set([...basis, d])].sort() } };
}
