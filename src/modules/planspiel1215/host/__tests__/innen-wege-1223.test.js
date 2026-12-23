// C2-ANSCHLUSS-MITTEL · 23.12.2026 — banc de host/innenWege1223.js : les distances du cache de la carte. Données inventées, aucun réseau.
import { describe, it, expect, vi } from "vitest";
import { karteAus, wegeAufKarte, wegeJePerson, wegeLesen, zieleAus } from "../innenWege1223.js";
import { hav } from "../../../../lib/geo.js";
const schluessel = async (p, r) => p + r, A = { lat: 50, lon: 8 }, B = { lat: 50.5, lon: 8.5 }, C = { lat: 51, lon: 9 };
const woche = (monday, titel, addr, tp = "") => ({ monday, blocks: [{ addr, titles: [titel], days: [{ tp }], pers: [{ perDay: [{ maId: "m1", gemeldet: "Anna" }] }, { perDay: [{ maId: "m3" }] }] }] });
const P = [{ id: "m1", start: "Weg 1" }, { id: "m2", start: "Weg 2" }, { id: "m3", start: "" }], { slug } = await import("../../../../lib/format.js");
const karte = (route = {}) => karteAus({ geo: { [`geo:${slug("Weg 1")}`]: A, [`geo:${slug("Weg 2")}`]: B, [`geo:${slug("Gleis 7")}`]: C, "geo:kaputt": { lat: "x" } }, route }, { schluessel, hav });
describe("innenWege1223", () => {
  it("l'adresse d'une Baustelle : semaine récente, Treffpunkt puis Kasten, carnet en dernier ; jamais son nom", () => {
    const z = zieleAus([woche("07.12.2026", "Nord", "Alt 1"), woche("14.12.2026", "Nord", "Neu 1", "Hauptstraße 5, 60311 Frankfurt")], { nord: "Buch 1", Sued: "Buch 2" }, ["Sued", "Ohne"]);
    expect(z.get("nord")).toEqual(["Hauptstraße 5, 60311 Frankfurt", "Neu 1", "Alt 1", "Buch 1"]); expect(z.get("sued")).toEqual(["Buch 2"]); expect(z.get("ohne")).toEqual([]);
  });
  it("une route du cache est mesurée ; deux points seuls ne donnent qu'une estimation ; un lieu inconnu ne donne rien", async () => {
    const o = { personen: P, orte: ["Nord", "Ohne"], ziele: new Map([["nord", ["Unbekannt", "Gleis 7"]], ["ohne", []]]) };
    const r = await wegeAufKarte({ ...o, karte: karte({ "route:50.0000,8.0000_51.0000,9.0000": 150.04 }) });
    expect(r[0]).toEqual({ id: "m1", ort: "Nord", km: 150, art: "karte" }); expect(r[1]).toMatchObject({ id: "m2", art: "geschaetzt", km: Math.round(hav(B, C) * 13) / 10 }); expect(r).toHaveLength(2); expect(JSON.stringify(r)).not.toMatch(/Weg|Gleis|lat/);
  });
  it("par personne : Tankanfrage, puis matrice, puis carte ; sinon ce qui manque", () => {
    const weeks = [woche("14.12.2026", "Nord", "")], f = (x) => wegeJePerson({ weeks, personen: P, km: [], matrix: [], karte: [], ziele: new Map([["nord", ["Gleis 7"]]]), ...x }), k = { karte: [{ id: "m1", ort: "nord", km: 9, art: "karte" }] };
    expect(f({ ...k, km: [["m1", "NORD", 7]], matrix: [["m1", "Nord", 8]] })[0].wege).toEqual([{ ort: "Nord", km: 7, art: "anfrage" }]); expect(f({ ...k, matrix: [["m1", "Nord", 8]] })[0].wege[0]).toMatchObject({ km: 8, art: "matrix" }); expect(f(k)[0].wege[0]).toMatchObject({ km: 9, art: "karte" });
    expect(f().map((x) => x.wege.map((w) => w.fehlt))).toEqual([["messung"], [], ["start"]]); expect(f({ ziele: new Map() })[0].wege[0].fehlt).toBe("ziel");
  });
  it("sans l'écran qui montre un trajet : refusé, rien n'est lu", async () => {
    const f = vi.spyOn(globalThis, "fetch"); expect(await wegeLesen({ weeks: [], mitarbeiter: P }, ["plan"])).toEqual(P.map((p) => ({ ma: p.id, zu: true }))); expect(f).not.toHaveBeenCalled(); f.mockRestore(); expect(await wegeLesen({ weeks: null, mitarbeiter: P }, ["fuel"])).toBeNull();
  });
});
