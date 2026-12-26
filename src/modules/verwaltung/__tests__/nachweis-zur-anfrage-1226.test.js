// ZWILLING-SMART-4 · 26.12.2026 — der hochgeladene Nachweis gehört zur offenen Anfrage. ERFUNDENE DATEN.
import { describe, expect, it } from "vitest";
import { angefragteTypen, gemeinterTyp, kartenStand, kartenText, typAmEintrag, typBeimUebernehmen } from "../nachweisZurAnfrage1226.js";
const T = [{ id: "sa", name: "SAKRA-Schein (Übung)", kategorie: "schein" }, { id: "si", name: "SiPo-Schein (Übung)", kategorie: "schein" }, { id: "m", name: "Sehtest (Übung)", kategorie: "medizinisch" }, { id: "eh", name: "Erste Hilfe (Übung)", kategorie: "pruefung" }];
const G = (typ, mehr = {}) => ({ id: `dokument-angefordert:ma-1:${typ}`, typ: "dokument_angefordert", ...mehr });
describe("welcher Nachweis ist gemeint", () => {
  it.each([["SAKRA-Schein (Übung)", "sa"], ["Sakra Schein 2027", "sa"], ["sakraschein neu", "sa"], ["Erste-Hilfe-Kurs", "eh"], ["Schein", undefined], ["Führerschein", undefined], ["Kranschein", undefined]])("%s", (n, id) => expect((gemeinterTyp(n, [T[0], T[1], T[3]]) || {}).id).toBe(id));
  it("zwei möglich : keiner", () => expect(gemeinterTyp("Schein Übung Bahn", [{ id: "a", name: "Bahn Eins" }, { id: "b", name: "Bahn Zwei" }])).toBe(null));
  it("nur die eigenen offenen Anfragen, nie ein medizinischer Typ", () => {
    expect(angefragteTypen([G("sa"), G("m"), { ...G("si"), id: "dokument-angefordert:ma-2:si" }], "ma-1", T).map((t) => t.id)).toEqual(["sa"]);
    expect(typAmEintrag("Sehtest", [G("m")], "ma-1", T, true)).toEqual({}); expect(typAmEintrag("Sakra", [G("sa")], "ma-1", T, true)).toEqual({ typId: "sa" }); expect(typAmEintrag("Sakra", [G("sa")], "ma-1", T, false)).toEqual({}); expect(typAmEintrag("Sakra", [], "ma-1", T, true)).toEqual({});
  });
});
describe("im Büro und auf der Karte", () => {
  it("übernehmen : der Typ am Eintrag, sonst die offene Anfrage ; Lesung gefallen oder AUS : wie bisher", async () => {
    const q = { maId: "ma-1", name: "Sakra Schein 2027" }; expect((await typBeimUebernehmen({ ...q, name: "x", typId: "si" }, T, () => [], true)).id).toBe("si"); expect((await typBeimUebernehmen(q, T, async () => [G("sa")], true)).id).toBe("sa");
    expect(await typBeimUebernehmen(q, T, async () => { throw new Error("weg"); }, true)).toBe(null); expect(await typBeimUebernehmen(q, T, async () => [G("sa")], false)).toBe(null);
  });
  it("Karte : Knopf, bis etwas da ist ; eine Liste erst fertig, wenn alles da ist", () => {
    const o = { maId: "ma-1", typen: T, an: true }, L2 = G("sa", { stuecke: [{ typ: "sa" }, { typ: "si" }] }), LM = G("m", { stuecke: [{ typ: "m" }, { typ: "sa" }] });
    expect(kartenStand(G("sa"), { ...o, qualis: [] })).toMatchObject({ alles: false, offen: [{ id: "sa" }] }); expect(kartenStand(G("sa"), { ...o, qualis: [{ typId: "sa" }] })).toMatchObject({ alles: true, offen: [] });
    expect(kartenStand(L2, { ...o, qualis: [{ typId: "sa" }] })).toMatchObject({ alles: false, offen: [{ id: "si" }], da: [{ id: "sa" }] }); expect(kartenStand(LM, { ...o, qualis: [{ typId: "sa" }] }).alles).toBe(false); expect(kartenStand(G("sa"), { ...o, qualis: [], an: false }).offen).toEqual([]);
  });
  it("der Name steht einmal", () => { expect(kartenText({ typName: "A", text: "A — bitte" })).toBe("A — bitte"); expect(kartenText({ typName: "A", text: "bitte" })).toBe("A — bitte"); expect(kartenText({ text: "bitte" })).toBe("bitte"); });
});
