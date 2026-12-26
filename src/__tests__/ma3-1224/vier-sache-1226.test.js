// MA-3, 26.12.2026 — dieselbe Sache und derselbe Tag gehen mit nach Smart, Team und Zwilling (Vertrag SACHE). Erfundene Namen.
import { describe, it, expect } from "vitest";
import { sacheAusStand, dingeMitNamen, weiterGesagt } from "../../modules/assistent/voll1224/vierSache1226.js";
import { frageAntworten, fragenStellen } from "../../lib/assistent/wissen/fragen/index.js";
import { welt as frageWelt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const W = { weeks: [{ blocks: [{ titles: ["Bahnhof Muster", ""], days: [{ kunde: "Muster AG" }] }, { titles: ["Testdorf BÜ"], days: [] }] }], stammdaten: { mitarbeiter: [{ id: "m1", name: "Enno Probe" }, { id: "m2", name: "Alba Test" }, { id: "m3", name: "Alba Muster" }], kunden: ["Muster AG"] }, fahrzeuge: [{ id: "f1", name: "Bus 6", kennzeichen: "MU-ST 6" }] };
const D = dingeMitNamen(W);

describe("Die Sache der letzten Antwort", () => {
  it("das Engste zuerst, mit Kennung und Tag", () => {
    expect(sacheAusStand({ person: "Enno Probe", baustelle: "Bahnhof Muster", zeit: { genannt: "tag", tag: "2026-12-28" } }, D)).toEqual({ art: "person", id: "mitarbeiter:m1", name: "Enno Probe", tag: "2026-12-28" });
    expect(sacheAusStand({ fahrzeug: "MU-ST 6", zeit: {} }, D)).toEqual({ art: "fahrzeug", id: "fahrzeug:f1", name: "Bus 6" });
    expect(sacheAusStand({ baustelle: "Bahnhof Muster", zeit: { genannt: "woche", woche: { montag: "2026-12-21" } } }, D)).toEqual({ art: "baustelle", name: "Bahnhof Muster", tag: "2026-12-21" });
    expect(sacheAusStand({ zeit: {} }, D)).toBe(null); expect(sacheAusStand(null, D)).toBe(null);
  });
  it("aus einer echten Antwort von Wily", () => {
    const w = frageWelt(), e = fragenStellen("Welche Leistungsnachweise fehlen beim Bahnhof Muster in KW 50?", { drole: "lnb", person: { name: "Muster Person" } }, w);
    expect(typeof frageAntworten).toBe("function"); expect(sacheAusStand(e.frageStand, dingeMitNamen(w.data))).toEqual({ art: "baustelle", name: "Bahnhof Muster", tag: "2026-12-07" });
  });
});
describe("Der gesagte Satz", () => {
  const stand = { person: "Enno Probe", zeit: { genannt: "tag", tag: "2026-12-28" } };
  it("« das » nimmt die Sache von eben", () => { expect(weiterGesagt("zeig mir das im zwilling", { stand, welt: W })).toEqual({ app: "zwilling", tut: "oeffnen", sache: { art: "person", id: "mitarbeiter:m1", name: "Enno Probe", tag: "2026-12-28" } }); });
  it("ohne eine Sache davor fragt Wily, er rät nicht", () => { expect(weiterGesagt("öffne das in smart", { welt: W })).toEqual({ app: "smart", tut: "oeffnen", sache: null, unklar: "das" }); });
  it("ein Name im Satz geht vor", () => { expect(weiterGesagt("zeig mir bahnhof muster im zwilling", { stand, welt: W }).sache).toEqual({ art: "baustelle", name: "Bahnhof Muster" }); expect(weiterGesagt("enno in team bitte", { welt: W }).sache.id).toBe("mitarbeiter:m1"); });
  it("zwei mit demselben Vornamen : unklar", () => { expect(weiterGesagt("zeig mir alba in smart", { welt: W })).toMatchObject({ sache: null, unklar: "name" }); });
  it("nur die Anwendung ; und was kein Wechsel ist", () => { expect(weiterGesagt("mach smart auf", { stand, welt: W })).toEqual({ app: "smart", tut: "oeffnen", sache: null }); expect(weiterGesagt("was hat der zwilling heute getan", { stand, welt: W })).toBe(null); });
  it("ins Team schreiben : mit der Sache", () => { expect(weiterGesagt("schreib das ins team", { stand, welt: W })).toMatchObject({ app: "team", tut: "schreiben", sache: { art: "person" } }); });
});
