// AUDIT-KOSTEN K08b (verdict de C.aud-kosten) — rien ne se perd : repli sur les Einsätze de la
// position-mère (même quelleId), puis sur tous ceux du chantier ; ce qu'aucun Einsatz ne porte
// va dans la ligne « Kraftstoff ohne Einsatz » de la carte, dans sa période. Total = Statistik.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kraftstoffJeEinsatz, ohneEinsatzEinbuchen, imZeitraum, OHNE_EINSATZ } from "../../modules/statistik/finanzenKraftstoff.js";

const E = (id, baustelle, tag, net) => ({ id, baustelle, date: new Date(tag + "T08:00:00"), net });
const r2 = (x) => Math.round(x * 100) / 100;

describe("K08b — jamais perdue", () => {
  it("la Rückzahlung soldée un mois plus tard suit sa position-mère, pas un autre Einsatz du chantier", () => {
    const G = { valid: [E("e1", "BS-A", "2026-10-05", 480), E("e2", "BS-A", "2026-11-20", 480)], fuelBy: {}, netBy: {} };
    const st = { echterKraftstoff: new Set(["BS-A"]), abgeleiteteKosten: [
      { kategorie: "kraftstoff", baustelle: "BS-A", datum: "2026-10-05", betrag: 100, quelleId: "a1" },
      { kategorie: "kraftstoff", baustelle: "BS-A", datum: "2026-11-02", betrag: -100, quelleId: "a1" },
      { kategorie: "kraftstoff", baustelle: "BS-A", datum: "2026-11-21", betrag: 30, quelleId: "a2" }] };
    const fu = kraftstoffJeEinsatz(G, st);
    expect(r2(fu(G.valid[0])), "mère + retour = 0").toBe(0);
    expect(r2(fu(G.valid[1]))).toBe(30);
    expect(fu.ohneEinsatz).toEqual([]);
  });
  it("chantier sans aucun Einsatz : la position va dans ohneEinsatz, puis dans la ligne de la carte (période juste)", () => {
    const G = { valid: [E("e1", "BS-A", "2026-10-05", 480)], fuelBy: {}, netBy: {} };
    const st = { echterKraftstoff: new Set(["BS-Z"]), abgeleiteteKosten: [
      { kategorie: "kraftstoff", baustelle: "BS-Z", datum: "2026-10-07", betrag: 44 },
      { kategorie: "kraftstoff", baustelle: "BS-Z", datum: "2026-11-07", betrag: 9 }] };
    const fu = kraftstoffJeEinsatz(G, st);
    expect(fu.ohneEinsatz.map((p) => p.betrag)).toEqual([44, 9]);
    const okt = ohneEinsatzEinbuchen({}, fu, (p) => p.baustelle, { mode: "monat", selM: "2026-10" });
    expect(okt).toEqual({ "BS-Z": { h: 0, ein: 0, lohn: 0, zu: 0, fuel: 44, aus: 0, n: 0 } });
    const fn = ohneEinsatzEinbuchen({ X: { h: 1, ein: 0, lohn: 0, zu: 0, fuel: 5, aus: 0, n: 1 } }, fu, () => OHNE_EINSATZ, { mode: "woche", montag: "2026-11-02" });
    expect(fn[OHNE_EINSATZ].fuel).toBe(9);
    expect(fn.X.fuel).toBe(5);
    expect(imZeitraum("2026-11-08", { mode: "woche", montag: "2026-11-02" })).toBe(true);
    expect(imZeitraum("2026-11-09", { mode: "woche", montag: "2026-11-02" })).toBe(false);
  });
  it("la carte Finanzen range la ligne dans ses quatre tables", () => {
    const src = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    const fv = src.slice(src.indexOf("function FinanzenView("), src.indexOf("function FinanzenView(") + 40000);
    expect((fv.match(/ohneEinsatzEinbuchen\(agg\(/g) || []).length, "byTag, byBst, byFn, byKunde").toBe(4);
  });
});
