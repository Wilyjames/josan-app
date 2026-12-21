// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG, Los D5 — PDF UND EXCEL DES LOHN-MONATS : DIE SPALTEN, DIE BRUTTO UND AUSZAHLUNG ERKLÄREN.
//  Das CSV des Monats trägt AZK, Ausgleich und VMA ; PDF und Excel desselben Monats nicht. Ihre Zeile ließ sich
//  nicht nachrechnen : Grundlohn + Zuschläge + Abw. ≠ Brutto (es fehlte das AZK-Geld / der Ausgleich),
//  Brutto − Abzüge ≠ Auszahlung (es fehlte das VMA).
//  Unter dem Schalter : « AZK-Geld » und « Ausgleich » stehen vor « Brutto », « VMA » danach — jede Spalte nur,
//  wenn eine der GEZEIGTEN Zeilen einen Betrag trägt (wie die Spalte « Aufstockung 8 h »). Kein Betrag ändert sich.
//  Schalter lohn:monat_export_geldspalten_1117 (app_config.read_from = "an") ; AUS = die neun Spalten von heute.
// ============================================================
import { geldLinie } from "../../lib/lohn.js";
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";

export const MONAT_EXPORT_GELDSPALTEN_SCHALTER = "lohn:monat_export_geldspalten_1117";
const FELDER = ["azkAuszahlung", "ausgleich", "vma"];
const liste = (rows) => (Array.isArray(rows) ? rows : []);

/** Welche der drei Spalten die gezeigten Zeilen brauchen — `{ azk, ausgleich, vma }` ; alles `false`, wenn der Schalter AUS ist. */
export function geldSpalten(rows) {
  const an = lohnEntscheidAn(MONAT_EXPORT_GELDSPALTEN_SCHALTER);
  const [azk, ausgleich, vma] = FELDER.map((f) => an && liste(rows).some((A) => A && (+A[f] || 0) !== 0));
  return { azk, ausgleich, vma };
}
/** Die Summe eines Feldes über die GEZEIGTEN Zeilen (nie ein Gesamtbetrag von anderswo). */
export const geldSpalteSumme = (rows, feld) => geldLinie(liste(rows).reduce((s, A) => s + (+(A && A[feld]) || 0), 0));

/** Fügt `[azk, ausgleich, vma]` in eine Zeile ein, die auf « Brutto, Abzüge, Auszahlung » endet ; ohne Spalte dieselbe Zeile. */
export function mitGeldSpalten(zeile, sp, werte = []) {
  if (!sp || (!sp.azk && !sp.ausgleich && !sp.vma)) return zeile;
  const n = zeile.length, [azk, ausgleich, vma] = werte;
  return [...zeile.slice(0, n - 3), ...(sp.azk ? [azk] : []), ...(sp.ausgleich ? [ausgleich] : []), zeile[n - 3], ...(sp.vma ? [vma] : []), ...zeile.slice(n - 2)];
}

/** Die ganze Tabelle eines Dokuments (`kopf`, `zeilen`, `summe` und die Spalten-Angaben in `meta`) mit den Geld-Spalten der
 *  gezeigten `rows` ; ohne Spalte DASSELBE Objekt. `fmt` formt die Beträge (PDF : Text ; Excel : Zahl). */
export function tabelleMitGeldSpalten(tab, rows, { kopf = [], fmt = (x) => x, meta = {} } = {}) {
  const sp = geldSpalten(rows);
  if (!sp.azk && !sp.ausgleich && !sp.vma) return tab;
  const out = { ...tab, kopf: mitGeldSpalten(tab.kopf, sp, kopf),
    zeilen: (tab.zeilen || []).map((z, i) => mitGeldSpalten(z, sp, FELDER.map((f) => fmt(+((rows[i] || {})[f]) || 0)))),
    summe: mitGeldSpalten(tab.summe, sp, FELDER.map((f) => fmt(geldSpalteSumme(rows, f)))) };
  for (const [k, v] of Object.entries(meta)) if (Array.isArray(tab[k])) out[k] = mitGeldSpalten(tab[k], sp, [v, v, v]);
  return out;
}
