// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG, Los B3 — EIN FEIERTAG IM URLAUB IST EIN FEIERTAG, KEIN URLAUBSTAG.
//  Das Urlaubskonto bucht den Feiertag nicht ab (abwesenheit/wirkung.js, verwaltung/logic.js : « Feiertag »), und
//  KATEGORIE_VORRANG sagt dasselbe. Aber `kategorienAusDaten` schreibt den Tag « Feiertag » nur, wenn der Vertrag
//  ihn ohnehin bezahlt bekommt (Baustelle : Vollzeit). Für Teilzeit auf der Baustelle blieb der Feiertag im Urlaub
//  ein bezahlter URLAUBStag — bezahlt, aber nie abgebucht : die Paie zählte einen Urlaubstag mehr als das Konto.
//  Entscheid (M6, 17.11.) : der Feiertag im Urlaub wird als FEIERTAG bezahlt, kein Urlaubstag.
//  Schalter lohn:feiertag_im_urlaub_1117 (app_config.read_from = "an") ; AUS = die Liste von heute.
//  Rein : dieselben Stunden, nur das Kürzel wechselt — Geld gleich, Urlaubstage = Konto.
// ============================================================
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";
import { feiertageFuerJahr } from "../../lib/lohn.js";

export const FEIERTAG_IM_URLAUB_SCHALTER = "lohn:feiertag_im_urlaub_1117";
export function feiertagImUrlaubAn() { return lohnEntscheidAn(FEIERTAG_IM_URLAUB_SCHALTER); }

/** `liste` (Kategorien eines Monats) : der Urlaubstag auf einem Werktags-Feiertag wird « Feiertag ». AUS : `liste` selbst. */
export function feiertagImUrlaub(liste, feiertage, monat, sd) {
  if (!feiertagImUrlaubAn() || !Array.isArray(liste) || !liste.some((k) => k && k.kuerzel === "Urlaub")) return liste;
  const frei = new Set();
  for (const f of feiertageFuerJahr(feiertage, Number(String(monat || "").slice(0, 4)) || null, sd)) {
    const iso = String(f || ""), d = new Date(iso + "T00:00:00");
    if (iso.slice(0, 7) === monat && !isNaN(d) && d.getDay() !== 0 && d.getDay() !== 6) frei.add(iso);
  }
  if (!frei.size) return liste;
  return liste.map((k) => (k && k.kuerzel === "Urlaub" && frei.has(String(k.datum)) ? { ...k, kuerzel: "Feiertag", imUrlaub: true } : k));
}
