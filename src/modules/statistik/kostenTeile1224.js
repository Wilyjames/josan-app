// ============================================================
//  Z2, 24.12.2026 (COORD) — Kostenmodell und Kosten-Inventar : jede Summe öffnet ihre Positionen, jede Position ihren Eintrag.
//  Gleiche Liste und gleicher Schalter wie die Rentabilität (zahlTeile1224.js, components/ZahlAuf.jsx). REIN ; keine Zahl wird neu gerechnet.
// ============================================================
import { clean } from "../../lib/format.js"; import { kostenPositionLabel } from "./logic.js"; import { positionZiel, SUMME } from "./zahlTeile1224.js";
import { lohnabzugPosten } from "./lohnabzugNetto1224.js";

const ct = (x) => Math.round((+x || 0) * 100), LOHN = /lohn|gehalt/i;
const neueste = (a, b) => String(b.tag || "").localeCompare(String(a.tag || ""));
const position = (kp, betrag, darf) => ({ wort: kostenPositionLabel(kp), name: true, tag: clean(kp.datum).slice(0, 10) || null, neben: clean(kp.baustelle) || "Pauschal / global", betrag, ziel: positionZiel(kp, darf) });

/** Bußgeld oder Material mit Lohnabzug. `s` : « brutto », « einbehalten » oder « netto ». Je Vorgang eine Zeile. */
export function abzugTeile(positionen, quelle, titel) {
  return (auf, darf = () => true) => {
    const s = auf && auf.s, l = lohnabzugPosten(positionen, quelle); if (!l.length || !["brutto", "einbehalten", "netto"].includes(s)) return null;
    const teile = l.map((x) => position(x.kp, x[s], darf)).filter((t) => ct(t.betrag)).map((t, i) => ({ ...t, wort: clean(t.wort).replace(/^Vom Lohn einbehalten: /, "") || String(i + 1) })).sort(neueste);
    return { titel: [null, `${titel}: ${{ brutto: "brutto", einbehalten: "vom Lohn einbehalten", netto: "netto" }[s]}`], wert: teile.reduce((a, t) => a + ct(t.betrag), 0) / 100, teile };
  };
}

/** Das Inventar : `k` = die Kostenart (ihre Positionen) oder SUMME (die Kostenarten). Lohn steht ohne das Recht auf den Verdienst je Person nur als Summe. */
export function inventarTeile(inv, { wort = (k) => k, jePerson = false } = {}) {
  const zu = (z) => LOHN.test(z.kategorie) && !jePerson;
  return (auf, darf = () => true) => {
    if (!auf) return null;
    if (auf.k === SUMME) return { titel: [null, "Kosten"], wert: (inv || []).reduce((a, z) => a + ct(z.summe), 0) / 100, teile: (inv || []).filter((z) => ct(z.summe)).map((z) => ({ wort: wort(z.kategorie), betrag: z.summe, sprung: zu(z) ? null : { k: z.kategorie, s: "summe" } })).sort((a, b) => Math.abs(b.betrag) - Math.abs(a.betrag)) };
    const z = (inv || []).find((x) => x.kategorie === auf.k); if (!z || !z.posten || zu(z)) return null;
    const teile = z.posten.filter((x) => ct(x.betrag)).map((x) => position(x.kp, x.betrag, darf)).sort(neueste), d = ct(z.summe) - teile.reduce((a, t) => a + ct(t.betrag), 0);
    return { titel: [null, wort(z.kategorie)], wert: z.summe, teile: d ? [...teile, { wort: "Rundung", betrag: d / 100 }] : teile };
  };
}
