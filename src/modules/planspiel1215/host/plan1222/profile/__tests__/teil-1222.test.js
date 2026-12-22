// PLANSPIEL · PLAN 1222 · profile/ — l'inscription au registre et l'adaptateur des sources (sans écran).
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import teil, { modell } from "../teil.js";
import { PROFILE } from "../daten.js";
import { funktionenLesen, modellFuer, quellenAus } from "../quellen1222.js";
import { probeStand } from "../../stunde/_probe.js";
import { zielAus } from "../stadt.jsx";

const zeilen = JSON.parse(readFileSync("docs/planspiel-1215/katalog-1213.json", "utf8")).zeilen;
describe("das Teil profile", () => {
  it("15 Punkte, Linien zu Gliedern und Bedingungen; ohne Lesung kein Zustand, keine 0", () => {
    const m = modell({ app: { _q: { katalog: { zeilen, vertretungen: [] } }, _heute: "2026-12-22" }, profil: "chefin", stand: probeStand() });
    expect(m.punkte.map((p) => p.id)).toEqual(PROFILE.map((p) => `prof.${p}`)); expect(m.linien.some((l) => l.von === "prof.lnb" && l.nach === "g5")).toBe(true); expect(m.punkte.find((p) => p.id === "prof.einsatzleiter").zustand).toBe("rot");
    const leer = modell({ app: {}, profil: "chefin", stand: null }); expect(leer.punkte.every((p) => p.zustand === null && p.stunden === null)).toBe(true);
    expect(teil).toMatchObject({ id: "profile" }); expect(typeof teil.stadt).toBe("function"); expect(teil.plaetze).toBeUndefined();   // keine eigene Szene
  });
  it("Ziele und Aktionen kommen aus dem gemeinsamen Stand; ein Profil ohne Lesung bleibt ohne Aufgaben", () => {
    const stand = probeStand(); expect(quellenAus({ _q: {} }, { stand }).arbeit).toEqual({});
    Object.assign(stand.profile.find((p) => p.key === "lnb"), { ziele: [{ id: "a", text: "Probe", stand: "erreicht" }], aktionen: [{ regel: "kette_schritt_wartet", text: "Probe", anzahl: 1, stunden: 8 }], alleWahr: false });
    const q = quellenAus({ _q: {} }, { stand }); expect(Object.keys(q.arbeit)).toEqual(["lnb"]); expect(q.arbeit.lnb).toMatchObject({ alleWahr: false, aktionen: [{ stunden: 8 }] }); expect(q.katalog).toBeNull();
  });
  it("wo die Stadt den Block bekommt", () => {
    expect(zielAus({ frage: "platz", ich: "lnb" })).toEqual({ art: "platz", id: "lnb" }); expect(zielAus({ frage: "platz", ich: "lnb", karte: "prof.qm", reiter: "was" })).toEqual({ art: "prof", id: "qm" });
    expect(zielAus({ karte: "prof.qm", reiter: "stellen" })).toBeNull(); expect(zielAus({ karte: "g3", reiter: "was" })).toBeNull(); expect(zielAus({ karte: "prof.mitarbeiter", reiter: "was" })).toBeNull(); expect(zielAus({ frage: "wenn", ich: "lnb" })).toBeNull();
    expect(zielAus({ katalogId: "abc" })).toEqual({ art: "kat", id: "abc" }); expect(zielAus({ karte: "mod.gibtsnicht" })).toBeNull(); expect(zielAus({ karte: "mod.ln" })).toEqual({ art: "mod", id: "ln" });
  });
  it("den Vertretungsplan liest nur die Leitung; eine Panne bleibt null", async () => {
    const L = { plan: vi.fn(async () => { throw new Error("x"); }), stamm: vi.fn(async () => ({ zuordnungen: [] })), namen: vi.fn(async () => ({})) };
    expect(await funktionenLesen({ profil: "lnb", heute: "2026-12-22", laden: L })).toEqual({ vertretungsplan: null, stamm: null, namen: null }); expect(L.plan).not.toHaveBeenCalled();
    const r = await funktionenLesen({ profil: "chefin", heute: "2026-12-22", laden: L }); expect(r.vertretungsplan).toBeNull(); expect(r.stamm).toEqual({ zuordnungen: [] }); expect(L.plan).toHaveBeenCalledWith({ von: "2026-12-22", bis: "2027-01-18" });
  });
  it("derselbe Stand, neu zusammengesetzt (standSammeln), rechnet das Modell nicht neu ; ein anderer Wert schon", () => {
    const app = { _q: { katalog: { zeilen, vertretungen: [] } }, _heute: "2026-12-22" }, stand = probeStand(), k = (s) => ({ app, profil: "chefin", stand: s });
    const m = modellFuer(k(stand)); expect(modellFuer(k({ ...stand }))).toBe(m); expect(modellFuer(k({ ...stand, neu: {} }))).not.toBe(m);
  });
});
