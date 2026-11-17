// ============================================================
//  17.11.2026 · LOHN-PRÜFUNG, Los D6 — VERLAUF « JAHR » = SUMME DER BEZAHLTEN MONATE.
//  Die Jahreszeile des Verlaufs rundete EINMAL über das ganze Jahr (Grundlohn, jede Zuschlagszeile, Mindestlohn,
//  bezahlte Kategorien). Bezahlt wird aber Monat für Monat, und jeder Lohn-Monat rundet seine eigenen Zeilen :
//  im Bank : drei gleiche Monate ergeben bezahlt 378,22 €, die Jahreszeile sagte 378,23 €.
//  Unter dem Schalter : die GELD-Felder der Jahreszeile sind die Summe der Monatszeilen desselben Verlaufs
//  (dieselbe Funktion, Periode « monat » — die Zeile, die dem Lohn-Monat auf den Cent gleicht, n°225).
//  Stunden, Anzahl, Abzüge, AZK-Geld, VMA und Ausgleich bleiben : sie waren schon monatlich oder exakt.
//  Schalter lohn:verlauf_jahr_monatssumme_1117 (app_config.read_from = "an") ; AUS = die Jahreszeile von heute.
// ============================================================
import { rund2 } from "../../lib/format.js";
import { lohnEntscheidAn } from "../../lib/lohnEntscheide1111.js";

export const VERLAUF_JAHR_SUMME_SCHALTER = "lohn:verlauf_jahr_monatssumme_1117";
export const verlaufJahrSummeAn = () => lohnEntscheidAn(VERLAUF_JAHR_SUMME_SCHALTER);

/** Setzt in jeder Jahresgruppe `groups[jahr]` die Geld-Felder auf die Summe der Monatszeilen `monatsRows` dieses Jahres. */
export function jahrGeldAusMonaten(groups, monatsRows) {
  for (const g of Object.values(groups || {})) {
    const ms = (monatsRows || []).filter((m) => m && String(m.key).slice(0, 4) === String(g.key));
    if (!ms.length) continue;
    const sum = (f) => rund2(ms.reduce((s, m) => s + (+f(m) || 0), 0));
    g.grund = sum((m) => m.grund);
    for (const z of Object.values(g.zuschlaege || {})) z.eur = sum((m) => m.zuschlaege && m.zuschlaege[z.name] && m.zuschlaege[z.name].eur);
    g.zuschlagSum = rund2(Object.values(g.zuschlaege || {}).reduce((s, z) => s + z.eur, 0));
    if (g.mindest != null) g.mindest = sum((m) => m.mindest);
    if (g.katBetrag != null) {
      g.katBetrag = sum((m) => m.katBetrag);
      const je = {};
      for (const [id, k] of Object.entries(g.katJe || {})) je[id] = { ...k, summe: sum((m) => m.katJe && m.katJe[id] && m.katJe[id].summe) };
      g.katJe = je;
    }
    g.brutto = rund2(g.grund + g.zuschlagSum + (g.katBetrag || 0) + (g.mindest || 0) + (g.azkAuszahlung || 0) + (g.ausgleich || 0));
  }
}
