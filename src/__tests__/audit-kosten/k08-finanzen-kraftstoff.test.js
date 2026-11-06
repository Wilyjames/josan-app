// AUDIT-KOSTEN K08 — la carte Finanzen (legacy FinanzenView) lit le carburant « payé, sinon
// estimation », comme la Statistik : un chantier au carburant payé connu fait taire l'estimation
// et porte le payé, réparti sur ses Einsätze du jour (sinon de la semaine) au prorata des minutes.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kraftstoffJeEinsatz } from "../../modules/statistik/finanzenKraftstoff.js";

const E = (id, baustelle, date, net) => ({ id, baustelle, date: new Date(date + "T08:00:00"), net });
const G = { valid: [E("e1", "BS-A", "2026-10-05", 480), E("e2", "BS-A", "2026-10-05", 240), E("e3", "BS-B", "2026-10-05", 480), E("e4", "BS-A", "2026-10-07", 480)],
  fuelBy: { e1: 20, e2: 10, e3: 40, e4: 20 }, netBy: {} };

describe("K08 Finanzen × carburant payé", () => {
  it("chantier payé : estimation tue, payé réparti au prorata ; chantier sans payé : estimation", () => {
    const st = { echterKraftstoff: new Set(["BS-A"]), abgeleiteteKosten: [
      { kategorie: "kraftstoff", baustelle: "BS-A", datum: "2026-10-05", betrag: 90 },
      { kategorie: "kraftstoff", baustelle: "BS-A", datum: "2026-10-08", betrag: 12 },   // pas d'Einsatz ce jour → semaine : e1, e2, e4
      { kategorie: "material", baustelle: "BS-A", datum: "2026-10-05", betrag: 999 }] };
    const fu = kraftstoffJeEinsatz(G, st);
    expect(Math.round(fu(G.valid[0]) * 100) / 100).toBe(60 + 4.8);
    expect(Math.round(fu(G.valid[1]) * 100) / 100).toBe(30 + 2.4);
    expect(Math.round(fu(G.valid[3]) * 100) / 100).toBe(4.8);
    expect(fu(G.valid[2]), "BS-B garde son estimation").toBe(40);
    const total = G.valid.reduce((s, e) => s + fu(e), 0);
    expect(Math.round(total * 100) / 100, "le payé entier (102) + l'estimation de BS-B (40)").toBe(142);
  });
  it("sans données Statistik : l'estimation de toujours", () => {
    const fu = kraftstoffJeEinsatz(G, undefined);
    expect(G.valid.map(fu)).toEqual([20, 10, 40, 20]);
  });
  it("la carte Finanzen lit cette règle (et plus G.fuelBy seul)", () => {
    const src = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const fv = src.slice(src.indexOf("function FinanzenView("), src.indexOf("function FinanzenView(") + 40000);
    expect(fv).toMatch(/kraftstoffJeEinsatz\(G,\s*stK\)/);
    expect(fv.match(/G\.fuelBy\[e\.id\]/g) || [], "ROUGE : la carte agrège encore l'estimation seule").toEqual([]);
  });
});
