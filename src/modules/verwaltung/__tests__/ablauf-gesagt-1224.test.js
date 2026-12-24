// Z1 (24.12.2026, 20261224013700) : was der Server schon gesagt hat, schickt die App nicht noch einmal ; ohne Tür bleibt alles wie zuvor. ERFUNDENE DATEN.
import { describe, it, expect, vi, beforeEach } from "vitest";
const h = vi.hoisted(() => ({ tuer: null, rufe: [] }));
vi.mock("../../notifications/repository.js", () => ({ notificationsRepository: { meldungenVomTyp: async () => [{ id: "dok-ablauf:d1:2026-12-31:7", typ: "dokument_ablauf", an: "dispo:verwaltung" }], ablaufGesagt: async (...a) => { h.rufe.push(a); return h.tuer(...a); } } }));
const LISTE = [{ id: "d1", ablaufAm: "2026-12-31", mitarbeiterId: "a" }, { id: "d2", ablaufAm: "2026-12-31", mitarbeiterId: "a" }, { id: "d3", ablaufAm: "2027-01-05", mitarbeiterId: "b" }];
beforeEach(() => { vi.resetModules(); h.rufe = []; });
const lesen = async (l = LISTE) => (await import("../ablaufBestand.js")).ablaufBestandLesen(["a", "b"], l);

describe("Ablauf-Bestand : gesagt ist gesagt", () => {
  it("zurückgezogene und gelistete Glocken zählen als da ; ein altes Datum nicht ; ohne Konto geht nichts an die Person", async () => {
    h.tuer = async () => ({ gesagt: ["dok-ablauf:d2:2026-12-31:7", "dok-ablauf:d3:2026-11-01:7", "dok-ablauf-ma:d1:2026-12-31:7"], ohneKonto: ["b"] });
    const r = await lesen(); expect(h.rufe).toEqual([[["d1", "d2", "d3"], ["a", "b"]]]);
    expect([...r.schonDa].sort()).toEqual(["dok-ablauf:d1:2026-12-31:7", "dok-ablauf:d2:2026-12-31:7"]);   // das alte Datum fehlt : sonst zöge die Passe es noch einmal zurück
    expect([...r.maSchonDa.get("a")]).toEqual(["dok-ablauf-ma:d1:2026-12-31:7"]); expect(r.maSchonDa.has("b")).toBe(false); expect(r.fehler).toBe(false);
  });
  it("Tür fehlt oder fällt : wie zuvor, ohne Fehler", async () => {
    for (const t of [async () => null, async () => { throw new Error("Netz"); }, async () => ({})]) { h.tuer = t; const r = await lesen(); expect([...r.schonDa]).toEqual(["dok-ablauf:d1:2026-12-31:7"]); expect(r.maSchonDa.has("b")).toBe(true); expect(r.fehler).toBe(false); }
  });
  it("keine Papiere : keine Frage", async () => { await lesen([]); expect(h.rufe).toEqual([]); });
});
