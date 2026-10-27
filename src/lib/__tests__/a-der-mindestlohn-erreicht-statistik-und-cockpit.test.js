// ============================================================
//  A — 26.10.2026 · AUDIT LOHN : le plancher de 8 h (ordre de Wilfrid du
//  22.10, `mindestJeTag`) entrait dans la PAIE mais pas dans `buildGeld` :
//  Statistik (export DATEV-Lohn compris) et GF-Cockpit additionnaient les
//  `lohnBy` d'Einsatz, et l'Aufstockung — une ligne par homme et par jour,
//  sans Einsatz à elle — n'y arrivait jamais. Mesuré : 111,52 € dans le
//  monde de démo, 1 339,79 € dans le monde mis à l'échelle.
//
//  LA RÈGLE : un seul lecteur (`lohn/logic.js#mindestAusGeld`) relit les
//  euros de `buildGeld` avec la MÊME porte datée que la paie. Le total et la
//  ligne par homme le portent. Le chantier NON : l'attribution de
//  l'Aufstockung à une Baustelle reste la décision ouverte du volet 4
//  (`lohnkostenJeBaustelle`, seau `ohneBaustelle.mindest`).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { readFileSync } from "node:fs";
import { buildGeld, normFin } from "../geld.js";
import { demoData } from "../demoData.js";
import { berechneLohnMonat, mindestAusGeld } from "../../modules/lohn/logic.js";
import { monthKey } from "../dates.js";

let D, G, ein, mois;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z"));
  D = demoData(); G = buildGeld(D, normFin({}), {});
  ein = G.all;   // la MÊME liste que buildGeld
  mois = [...new Set(ein.filter((e) => e.date).map((e) => monthKey(e.date)))].sort();
});
afterAll(() => vi.useRealTimers());

describe("A — l'Aufstockung 8 h arrive dans les euros de buildGeld", () => {
  it("le monde de démo porte bien une Aufstockung (sinon ce banc ne mesure rien)", () => {
    const p = mois.reduce((s, m) => s + (berechneLohnMonat({ einsaetze: ein, sd: D.stammdaten, konfig: {}, ist: {}, monat: m }).summe.mindest || 0), 0);
    expect(p).toBeGreaterThan(0);
  });

  it("Σ mindestAusGeld = Σ des lignes Mindestlohn des bulletins, au centime", () => {
    const paie = mois.reduce((s, m) => s + Math.round((berechneLohnMonat({ einsaetze: ein, sd: D.stammdaten, konfig: {}, ist: {}, monat: m }).summe.mindest || 0) * 100), 0);
    const M = mindestAusGeld(G);
    expect(Math.round(M.summe * 100)).toBe(paie);
    expect(Object.values(M.jeName).reduce((s, x) => s + Math.round(x * 100), 0)).toBe(paie);
  });

  it("le filtre de période se pose sur le JOUR de l'Aufstockung", () => {
    const M = mindestAusGeld(G, { imZeitraum: () => false });
    expect(M.summe).toBe(0);
  });

  it("le GF-Cockpit et l'export DATEV-Lohn de la Statistik le lisent", () => {
    const cockpit = readFileSync(new URL("../../modules/koordination/components/GfCockpit.jsx", import.meta.url), "utf8");
    expect(cockpit).toMatch(/firmenErgebnis\(\{[^}]*periode: "jahr"/); expect(readFileSync(new URL("../../modules/statistik/firmenkosten.js", import.meta.url), "utf8")).toMatch(/mindestAusGeld\(geld, \{ imZeitraum: \(d\) => inPeriode\(d, periode, anker\) \}\)/);   // 26.10.2026 : le Cockpit lit l'année de la Statistik, dont le seau « mindest » EST mindestAusGeld (firmenkosten.js)
    const stat = readFileSync(new URL("../../modules/statistik/components/StatistikBereich.jsx", import.meta.url), "utf8");
    expect(stat).toMatch(/mindestAusGeld\(G, \{ imZeitraum: inP \}\)/);
  });
});
