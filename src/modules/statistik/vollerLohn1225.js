// ============================================================
//  Z2, 25.12.2026 (COORD : « die Euros, die sich widersprechen ») — DER LOHN EINER SCHICHT, WIE DIE STATISTIK IHN ZÄHLT.
//  Kosten & Erlöse zeigte in den Tabellen nur das Brutto je Schicht, oben und in der Statistik standen Verpflegungsgeld und Arbeitgeberanteile dabei :
//  dieselbe Baustelle, derselbe Monat, zwei Löhne. Hier entsteht der volle Lohn je Schicht, mit denselben Regeln wie firmenkosten.js
//  (beitragsfrei1225.js, arbeitgeberAnteil1224.js). Die Summe je Baustelle ist die der Statistik, höchstens einen Cent Rundung daneben.
//  Nur Anzeige : Lohn, Nachweis und DATEV lesen das nicht. REIN.
// ============================================================
import { arbeitgeberSatz } from "./arbeitgeberAnteil1224.js";

/** `geld` (buildGeld) mit dem vollen Lohn in `lohnBy`. Kein Satz gelesen : 0 € bleibt 0 €. */
export function mitVollemLohn(geld, sd = geld && geld.sd) {
  if (!geld || !geld.lohnBy) return geld;
  const lohnBy = {}, satzJe = new Map(), satz = (d) => { const j = d instanceof Date ? d.getFullYear() : 0; if (!satzJe.has(j)) satzJe.set(j, (arbeitgeberSatz(sd, d instanceof Date ? d : new Date()) || {}).prozent || 0); return satzJe.get(j); };
  for (const e of geld.all || []) {
    const t = (geld.lohnTeileBy || {})[e.id] || {}, vma = +t.vma || 0, ganz = (+geld.lohnBy[e.id] || 0) + vma, frei = Math.min(ganz, vma + (+t.frei || 0));
    lohnBy[e.id] = ganz > 0 ? ganz + ((ganz - frei) * satz(e.date)) / 100 : ganz;
  }
  return { ...geld, lohnBy };
}
