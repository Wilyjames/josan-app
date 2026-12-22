// PLANSPIEL · PLAN 1222 · profile/ — l'inscription au registre et l'adaptateur des sources (sans écran).
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import teil, { modell } from "../teil.js";
import { PROFILE } from "../daten.js";
import { funktionenLesen, quellenAus } from "../quellen1222.js";
import { probeStand } from "../../stunde/_probe.js";
import { zustandSetzen } from "../../../../../zwillingZustand/zustand.js";

const zeilen = JSON.parse(readFileSync("docs/planspiel-1215/katalog-1213.json", "utf8")).zeilen;
afterEach(() => zustandSetzen(null));
describe("das Teil profile", () => {
  it("15 Punkte, Linien zu Gliedern und Bedingungen; ohne Lesung kein Zustand, keine 0", () => {
    const m = modell({ app: { _q: { katalog: { zeilen, vertretungen: [] } }, _heute: "2026-12-22" }, profil: "chefin", stand: probeStand() });
    expect(m.punkte.map((p) => p.id)).toEqual(PROFILE.map((p) => `prof.${p}`)); expect(m.linien.some((l) => l.von === "prof.lnb" && l.nach === "g5")).toBe(true); expect(m.punkte.find((p) => p.id === "prof.einsatzleiter").zustand).toBe("rot");
    const leer = modell({ app: {}, profil: "chefin", stand: null }); expect(leer.punkte.every((p) => p.zustand === null && p.stunden === null)).toBe(true);
    expect(teil.id).toBe("profile"); expect(Object.keys(teil.plaetze)).toEqual(["profil", "unten"]);
  });
  it("Aufgaben nur für Profile des Kontos; das Zusammengesetzte wird nicht verändert", () => {
    expect(quellenAus({ _q: {} }).arbeit).toEqual({}); zustandSetzen({ fakten: [{ id: "kompass:1", quelle: "kompass", regel: "probe", titel: "Probe", daten: {} }], ich: ["lnb"], gelesenAm: null });
    const q = quellenAus({ _q: {}, _heute: "2026-12-22" }); expect(Object.keys(q.arbeit)).toEqual(["lnb"]); expect(q.arbeit.lnb.aktionen).toHaveLength(1); expect(q.katalog).toBeNull();
  });
  it("den Vertretungsplan liest nur die Leitung; eine Panne bleibt null", async () => {
    const L = { plan: vi.fn(async () => { throw new Error("x"); }), stamm: vi.fn(async () => ({ zuordnungen: [] })), namen: vi.fn(async () => ({})) };
    expect(await funktionenLesen({ profil: "lnb", heute: "2026-12-22", laden: L })).toEqual({ vertretungsplan: null, stamm: null, namen: null }); expect(L.plan).not.toHaveBeenCalled();
    const r = await funktionenLesen({ profil: "chefin", heute: "2026-12-22", laden: L }); expect(r.vertretungsplan).toBeNull(); expect(r.stamm).toEqual({ zuordnungen: [] }); expect(L.plan).toHaveBeenCalledWith({ von: "2026-12-22", bis: "2027-01-18" });
  });
});
