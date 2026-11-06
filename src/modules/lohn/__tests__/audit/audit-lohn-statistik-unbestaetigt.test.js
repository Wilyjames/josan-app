// AUDIT (export-cloture-retenues) — Statistik : le coût Lohn par Baustelle
// doit être la somme de la paie (règle « somme des coûts par Baustelle =
// somme des paies », lohn/logic.js#lohnkostenJeBaustelle). Or la Statistik
// (statistik/components/StatistikBereich.jsx -> lib/geld.js#buildGeld ->
// statistik/logic.js#baustellenBasis) prend `geld.all` + `lohnVoll` : elle
// ignore la Bestätigung (`nurBestaetigt`, défaut true) que la paie applique
// par `zaehltMit(e, K, statusMap)`. Une Schicht NON bestätigt (« rien ne se
// calcule à son nom », Wortlaut 18.07) est donc 0 € dans la paie et
// 100 % dans la Lohnkosten du chantier.
// ROUGE tant que le défaut existe.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { lohnVoll, statusWirkung } from "../../../../lib/lohn.js";
import { berechneLohnMonat, lohnkostenJeBaustelle } from "../../logic.js";
import { baustellenBasis } from "../../../statistik/logic.js";
import { buildGeld } from "../../../../lib/geld.js";
import { emptyBlock } from "../../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../../lib/stammdaten.js";
import { zaehltMit } from "../../logic.js";

const NAME = "P-AUDIT-STAT";
const SD = { mitarbeiter: [{ id: "a1", name: NAME, vertrag: "vollzeit_168" }], loehne: { a1: { std: 20 } },
  zuschlaege: { feiertage: [], regeln: [] } };
const schicht = (id, tag) => {
  const d = new Date(2026, 8, tag);   // septembre 2026, avant les Stichtage D2/LN
  return { id, name: NAME, date: d, monday: d, tag: 0, funktion: "100 SI", von: "07:00", bis: "15:00",
    net: 450, uhrzeit: "07:00-15:00", baustelle: "B-AUDIT", status: "", wirk: statusWirkung("") };
};
const E = [schicht("s1", 8), schicht("s2", 9)];
// s1 bestätigt (vert), s2 PAS bestätigt (rouge)
const STATUS = new Map([["s1", { st: "bestaetigt" }], ["s2", { st: "offen" }]]);

describe("AUDIT · Statistik-Lohnkosten = Paie (Schicht non bestätigt)", () => {
  it("la paie ne compte que la Schicht bestätigt", () => {
    const res = berechneLohnMonat({ einsaetze: E, sd: SD, konfig: {}, monat: "2026-09", statusMap: STATUS });
    expect(res.summe.brutto).toBe(150);   // 7,5 h × 20 €
    const proj = lohnkostenJeBaustelle({ einsaetze: E, sd: SD, konfig: {}, vonMonat: "2026-09", bisMonat: "2026-09", statusMap: STATUS });
    expect(proj.summe.gesamt).toBe(150);
  });

  it("la Statistik (chemin buildGeld -> baustellenBasis) doit lire le même chiffre", () => {
    // ce que fait buildGeld l.488 pour CHAQUE Einsatz de `all`
    const lohnBy = {}, lohnTeile = {};
    for (const e of E) { if (!zaehltMit(e, {}, STATUS)) { lohnBy[e.id] = 0; lohnTeile[e.id] = { grund: 0, zu: [], vma: 0 }; continue; }   // L-M7 : la porte que buildGeld applique désormais (`lohnZaehlt`, banc ci-dessous)
      const L = lohnVoll(SD, e, e.date, null); lohnBy[e.id] = L.total;
      lohnTeile[e.id] = { grund: L.grund, zu: (L.zu.list || []).map((z) => ({ lohnart: z.lohnart, name: z.name, eur: z.eur })), vma: 0 }; }
    const bs = baustellenBasis({ einsaetze: E, lohnBy, lohnTeile, periode: "monat", ankerIso: "2026-09-15" });
    const lohnEur = bs.get("B-AUDIT").lohnCt / 100;
    expect(lohnEur).toBe(150);   // ROUGE : 300 — la Schicht non bestätigt est comptée au chantier
  });
});

// L-M7 (06.11.2026) : la porte de la Statistik elle-même — `buildGeld` reçoit `lohnZaehlt` (la Bestätigung de la
// paie, `useLohnZaehlt`) et une Schicht que la paie ne compte pas ne coûte rien au chantier.
describe("L-M7 · buildGeld applique la porte de la paie", () => {
  const b = emptyBlock();
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  [0, 1].forEach((d) => { b.titles[d] = "B-AUDIT"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "K", anr: "A-1" };
    b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" }; });
  const data = { stammdaten: mitStandardStammdaten({ ...SD, mitarbeiter: [{ id: "a1", name: NAME, vertrag: "vollzeit_168" }] }),
    weeks: [{ tag: "07.09-13.09.26", monday: new Date(2026, 8, 7).toISOString(), blocks: [b] }] };
  it("sans porte : les deux Schichten coûtent ; avec la porte : seule la bestätigt", () => {
    const ohne = buildGeld(data, {}, {});
    const ids = ohne.all.map((e) => e.id);
    expect(ids).toHaveLength(2);
    const summe = (g) => Math.round(g.all.reduce((s, e) => s + (g.lohnBy[e.id] || 0), 0) * 100) / 100;
    expect(summe(ohne)).toBe(300);
    const st = new Map([[ids[0], { st: "bestaetigt" }], [ids[1], { st: "offen" }]]);
    const mit = buildGeld(data, {}, { lohnZaehlt: (e) => zaehltMit(e, {}, st) });
    expect(summe(mit)).toBe(150);
    expect(ids[1] in mit.rateBy).toBe(false);   // ni plancher 8 h
    expect(mit.lohnTeileBy[ids[1]].grund).toBe(0);
  });
});
describe("L-M7 · les écrans de coût passent la porte", () => {
  const lies = (p) => readFileSync(p, "utf8");
  it("Statistik, GF-Cockpit et les périodes du Cockpit passent `lohnZaehlt` (useLohnZaehlt) à buildGeld", () => {
    expect(lies("src/modules/statistik/components/StatistikBereich.jsx")).toMatch(/useLohnZaehlt\(data\)[\s\S]*buildGeld\(data, fin, \{[^}]*lohnZaehlt(, befund)? \}\)/);
    expect(lies("src/modules/statistik/useFirmenErgebnisse.js")).toMatch(/useLohnZaehlt\(data\)[\s\S]*lohnZaehlt \}\)\)/);
    expect(lies("src/modules/koordination/components/GfCockpit.jsx")).toMatch(/useLohnZaehlt\(data\)[\s\S]*firmenErgebnis\(\{[^}]*lohnZaehlt \}\)/);
    expect(lies("src/modules/statistik/firmenkosten.js").match(/buildGeld\(data, fin, \{[^}]*lohnZaehlt(, befund)? \}\)/g)).toHaveLength(2);
  });
});
