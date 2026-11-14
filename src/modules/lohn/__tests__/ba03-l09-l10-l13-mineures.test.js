// M1.ba-03b · L09, L10, L13 (audit M2 docs/AUDIT-1111/lohn.md, MINEURES). Repris des bancs .rouge de M2. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { bueroTagesZeile } from "../bueroNachweisExcel.js";
import { lnFreigabeDateien } from "../../ln/speicherFreigabe.js";
import { stundenlohnSetzen, LEEREN_GESCHLOSSEN_TEXT, LEEREN_DATIERT_TEXT } from "../stundenlohnTabelle.js";

describe("L09 · Excel Büro : pause d'une journée de plus de 9 h", () => {
  it("10 h → 45 min ; 8 h → 30 min (inchangé)", () => {
    expect(bueroTagesZeile({ kategorie: "buero", std: 10 }).pause).toBe(45);
    expect(bueroTagesZeile({ kategorie: "buero", std: 8 }).pause).toBe(30);
  });
});
describe("L10 · Speicher freigeben : tous les PDF du LN libéré", () => {
  it("ln-a libéré → f1, f2, f3 ; un PDF encore réclamé par ln-b reste", () => {
    const st = { "ln-a": { fileId: "f1", dateien: [{ fileId: "f1" }, { fileId: "f2" }, { fileId: "f3" }] }, "ln-b": { fileId: "f9", dateien: [{ fileId: "f3" }] } };
    const r = lnFreigabeDateien(st, ["ln-a"]);
    expect([...r.entfernen].sort()).toEqual(["f1", "f2"]);
    expect(r.behalten).toEqual(["f3"]);
  });
});
describe("L13 · vider un Stundenlohn daté : le refus dit la vraie raison", () => {
  const appel = async (bau) => { try { await stundenlohnSetzen({ maId: "m9", feld: "std", wert: "", basis: async () => {}, lesen: async () => ({ konditionen: [{ art: "grundlohn", mitarbeiterId: "m9", wert: 15, gueltigAb: "2026-01-01" }], bau, buero: {} }), konditionSetzen: async () => {}, heute: "2026-11-11" }); return ""; } catch (e) { return e.message; } };
  it("aucun mois fermé → pas « geschlossener Monat »", async () => {
    const msg = await appel({});
    expect(msg).not.toBe(LEEREN_GESCHLOSSEN_TEXT);
    expect(msg).toBe(LEEREN_DATIERT_TEXT);
  });
});
