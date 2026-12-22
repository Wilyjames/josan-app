// concept 15.2 — la lecture des trajets pour la leçon des départs de nuit : fenêtre, minimisation, échecs. Données inventées, aucune base.
import { describe, it, expect } from "vitest";
import { nachtfahrtenLaden } from "../v2Nachtfahrten1222.js";
import { berlinTag, berlinTagPlus } from "../dates.js";

const F = { id: "f1", datum: "2026-12-10", abfahrtZeit: "20:30", ts: "2026-12-08T09:00:00Z", status: "Bestätigt", fahrzeugArt: "dienst", baustelle: "Baustelle A", kmFahrgemeinschaft: 80,
  fahrer: { maId: "ma-1", name: "Person Eins", startQuelle: "unterkunft", start: "Musterweg 1" }, mitfahrer: [{ name: "Person Zwei" }] };
const tore = (x = {}) => ({ berlinTag, berlinTagPlus, sGetStand: async () => ({ wert: { fahrgemeinschaften: [F, { ...F, id: "alt", datum: "2026-08-01" }] }, gefallen: null }),
  verlaufListe: async () => [{ ref: "f1", aktion: "geaendert", ts: "2026-12-10T17:00:00Z", vorher: "Person Eins · 20:30", nachher: "Person Zwei · 21:00", akteur: "x" }], verlaufArchiv: async () => [], ...x });
const jetzt = new Date("2026-12-22T09:00:00Z");

describe("nachtfahrtenLaden", () => {
  it("douze semaines ; ni nom, ni adresse, ni Baustelle, ni kilomètre ne sort", async () => {
    const r = await nachtfahrtenLaden({ jetzt, tore: tore() });
    expect(r.fahrten.map((f) => f.id)).toEqual(["f1"]);
    expect(r.fahrten[0].startQuelle).toBe("unterkunft");
    expect(JSON.stringify(r)).not.toMatch(/Person|Musterweg|Baustelle A|ma-1|80/);
    expect(r.ereignisse).toEqual([{ ref: "f1", aktion: "geaendert", ts: "2026-12-10T17:00:00Z", nachher: "" }]);
  });
  it("lecture tombée, refusée, tronquée ou journal coupé → null, jamais une liste vide", async () => {
    expect((await nachtfahrtenLaden({ jetzt, tore: tore({ sGetStand: async () => ({ wert: { fahrgemeinschaften: [F] }, gefallen: new Error("x") }) }) })).fahrten).toBeNull();
    expect((await nachtfahrtenLaden({ jetzt, tore: tore({ sGetStand: async () => ({ wert: null, gefallen: null }) }) })).fahrten).toBeNull();
    const teil = Object.defineProperty([], "unvollstaendig", { value: true });
    expect((await nachtfahrtenLaden({ jetzt, tore: tore({ verlaufArchiv: async () => teil }) })).ereignisse).toBeNull();
    expect((await nachtfahrtenLaden({ jetzt, tore: tore({ verlaufListe: async () => { throw new Error("x"); } }) })).ereignisse).toBeNull();
    expect((await nachtfahrtenLaden({ jetzt, tore: tore({ ganzAus: () => true }) })).ereignisse).toBeNull();
  });
});
