// ============================================================
//  04.11.2026 · LN-ABGLEICH — DER STICHTAG DER REGELN AUS DEN LOHNNACHWEISEN.
//
//  Abgleich der Paie mit den Lohnnachweisen der Firma (Stundenzettel-
//  Zusammenstellung, Lohnkosten-Block). Entscheide des Inhabers :
//   · « tte les regle c est ab 01.09 » — jede Regel des Abgleichs gilt für
//     Schichten / Monate AB dem 01.09.2026 ;
//   · « Aligne tt les reglage selon le documents ».
//
//  Jede Regel hat ihren eigenen Stichtag in den Stammdaten (ein Feld
//  « YYYY-MM-DD »), sonst den gemeinsamen `sd.lnAbgleichAb`, sonst den
//  Standard `LN_ABGLEICH_AB`. Ein Tag, der sich nicht lesen lässt, fällt
//  unter die neue Regel (wie D1, wie `zuschlagBasisAb`).
//
//  Die Felder (alle optional) :
//    zuschlagBasisAb    — %-Zuschläge auf den Grundlohn (lib/lohn.js)
//    zuschlagRegelnAb   — NZ 23–06 · FZ 100 % · ÜZ 25 % über 8 h · SZ 0–24 h
//    pauseZuschlagAb    — die ganze Pause aus dem Nacht-/Sonntags-/Feiertagsteil
//    pausenregelAb      — Pause 30 min bis 9 h brutto (45 erst darüber)
//    vmaAb              — VMA 8 € je Baustellentag ≥ 8 h, ausgezahlt
//    feiertagBezahltAb  — Feiertag nicht gearbeitet : 8 h für Vollzeit, nie Minijob
//    azkFolgemonatAb    — AZK : Aufbau im Folgemonat bezahlt, Abbau nur aus Saldo, NEU ≥ 0
//
//  Rein : weder Magazin noch Netz. Kein Import aus lib/lohn.js (vertrag.js
//  und nachweis.js lesen diese Datei, lohn.js liest vertrag.js).
// ============================================================
import { clean } from "./format.js";
import { isoDay, revDate } from "./dates.js";

export const LN_ABGLEICH_AB = "2026-09-01";
export const LN_ABGLEICH_FELDER = Object.freeze(["zuschlagBasisAb", "zuschlagRegelnAb", "pauseZuschlagAb",
  "pausenregelAb", "vmaAb", "feiertagBezahltAb", "azkFolgemonatAb"]);

const ISO = /^\d{4}-\d{2}-\d{2}$/;
/** « aus » : der Abgleich ist ausgeschaltet — die Regel gilt an keinem Tag (alte Rechnung, wie vor dem 04.11.2026). */
export const LN_AUS = "9999-12-31";
const lesbar = (x) => { const s = clean(x == null ? "" : x); return s.toLowerCase() === "aus" ? LN_AUS : ISO.test(s) ? s : ""; };
let STANDARD = LN_ABGLEICH_AB;
/** Der Standard-Stichtag (ohne Feld in den Stammdaten). Für die kalibrierten Prüfwelten (vt2609, vt-lns, …) :
 *  `setLnAbgleichStandard("aus")` hält sie auf der Rechnung, auf der ihr Orakel geeicht ist ; `null` = 01.09.2026. */
export function setLnAbgleichStandard(ab) { STANDARD = lesbar(ab) || LN_ABGLEICH_AB; }
export const lnAbgleichStandard = () => STANDARD;

/** Der Stichtag einer Regel : eigenes Feld → `sd.lnAbgleichAb` → Standard (01.09.2026). « aus » = nie. */
export function lnAbgleichAb(sd, feld) {
  return lesbar(sd && feld ? sd[feld] : "") || lesbar(sd && sd.lnAbgleichAb) || STANDARD;
}

/** Der Tag (ISO) eines Datums / Monats ; ein Monat zählt mit seinem ersten Tag. */
export function lnTag(datum) {
  if (datum == null || datum === "") return "";
  if (typeof datum === "string") {
    const m = /^\s*(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(datum);
    if (m) return `${m[1]}-${m[2]}-${m[3] || "01"}`;
  }
  const d = revDate(datum);
  return d ? isoDay(d) : "";
}

/** Gilt die Regel `feld` an diesem Tag / in diesem Monat ? Unlesbar = ja. */
export function lnAbgleichGilt(sd, feld, datum) {
  const t = lnTag(datum);
  return !t || t >= lnAbgleichAb(sd, feld);
}
