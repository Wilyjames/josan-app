// ============================================================
//  MESURE · ligne 145 (13.12.2026) — Raccordement 2 : les constats Material, Statistik, Notation portent leur UNITÉ
//  (ce qui ne se traduit pas en heures garde son unité, ligne 50) sous zwilling:messung_alles_1213. AUS : à l'octet.
//  À jouer en UTC puis en Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const KEY = "zwilling:messung_alles_1213";
async function lade(karte) {
  vi.resetModules();
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  return import("../../../zwillingZustand/assistenten.js");
}
afterEach(() => { vi.resetModules(); });

const MAT = [{ id: "m1", name: "Bake", mindest: 10, verfuegbar: 4 }, { id: "m2", name: "Leuchte", mindest: 5, verfuegbar: 0 }];
const STAT = [{ id: "s1", baustelle: "A7", status: "Offen", frist: "2026-12-10" }, { id: "s2", baustelle: "B3", status: "Offen", frist: "2026-12-16" }];
const NOT = { vorschlaege: [{ createdAt: "2026-12-10T08:00:00Z" }, { createdAt: "2026-12-11T08:00:00Z" }], stellungnahmen: [] };

describe("ligne 145", () => {
  it("AUS (absente, « aus ») : les constats d'hier, à l'octet (stunden: 0 compris)", async () => {
    const A = await lade({});
    const vorher = [A.materialKonstate(MAT, "2026-12-13"), A.statistikKonstate(STAT, "2026-12-13"), A.notationKonstate(NOT)];
    const B = await lade({ [KEY]: "aus" });
    expect([B.materialKonstate(MAT, "2026-12-13"), B.statistikKonstate(STAT, "2026-12-13"), B.notationKonstate(NOT)]).toEqual(vorher);
    expect(vorher[1][0].daten.stunden).toBe(0);
  });
  it("AN : chaque constat porte son unité et sa quantité, jamais « 0 h »", async () => {
    const A = await lade({ [KEY]: "an" });
    expect(A.materialKonstate(MAT, "2026-12-13").map((k) => [k.daten.einheit, k.daten.menge])).toEqual([["Stück unter Mindestbestand", 6], ["Stück unter Mindestbestand", 5]]);
    expect(A.statistikKonstate(STAT, "2026-12-13").map((k) => [k.daten.einheit, k.daten.menge])).toEqual([["Tage überfällig", 3], ["Tage bis zur Frist", 3]]);
    const n = A.notationKonstate(NOT);
    expect([n[0].daten.einheit, n[0].daten.menge]).toEqual(["Fälle", 2]);
    for (const k of [...A.statistikKonstate(STAT, "2026-12-13"), ...n]) expect(k.daten).not.toHaveProperty("stunden");
    expect(JSON.stringify(n)).not.toMatch(/Anna|Bernd/);
  });
});

describe("ligne 361 — « Stand » de la source, à l'heure de Berlin", () => {
  it("quelleZeile ajoute la dernière écriture lue au serveur ; illisible ou absente : rien", async () => {
    const { quelleZeile, deStand } = await import("../ziele.js");
    const def = { text: "Quelle: aktive Projekte" };
    expect(quelleZeile(def, { stand_quelle: "2026-12-12T13:05:00Z" })).toBe("Quelle: aktive Projekte · Stand 12.12.2026, 14:05");
    expect(quelleZeile(def, { stand_quelle: "2026-07-01T22:30:00Z" })).toBe("Quelle: aktive Projekte · Stand 02.07.2026, 00:30");
    expect(quelleZeile(def, { stand_quelle: null })).toBe("Quelle: aktive Projekte");
    expect(quelleZeile(def, { stand_quelle: "kaputt" })).toBe("Quelle: aktive Projekte");
    expect(deStand("")).toBe("");
  });
});
