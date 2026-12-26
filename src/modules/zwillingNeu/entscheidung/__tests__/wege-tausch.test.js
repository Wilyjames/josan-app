// Zwei Wege mit denselben Personen, nur die Tage getauscht : ein Weg, und er sagt, wer wann kommt.
import { describe, expect, it } from "vitest";
import { entscheidungAus, entscheidungen } from "../modell.js";

const MIN = (iso) => Date.parse(iso) / 60000, tag = (t, i) => ({ von: MIN(`2026-12-${t}T06:00:00Z`), bis: MIN(`2026-12-${t}T14:00:00Z`), baustelle: "Übung", schichtId: `21.12-27.12.26|1|${i}`, objekt: `schicht:1-${i}` });
const s = (wo, id, wagen = {}) => ({ ...wo, text: "200 HELFER auf „Übung“", person: `Person ${id}`, personId: id, fahrzeug: null, fahrzeugId: null, zuBestaetigen: ["Verfügbarkeit nicht erklärt"], ...wagen });
const DO = tag(24, 3), FR = tag(25, 4), weg = (rang, schritte, gerettet = 16) => ({ rang, titel: "2 Personen springen ein", gerettet, sicher: 0, schritte });
const fall = (optionen) => entscheidungAus({ id: "f", sorte: "Stelle unbesetzt", titel: "x", zustaendig: "einsatzleiter", optionen }, { jetzt: MIN("2026-12-23T10:00:00Z"), heute: "2026-12-23" });
describe("getauschte Tage", () => {
  it("dieselben zwei Personen : ein Weg, mit dem Tag bei jeder Person", () => {
    const e = fall([weg(1, [s(DO, "a"), s(FR, "b")]), weg(2, [s(DO, "b"), s(FR, "a")])]);
    expect(e.wege).toHaveLength(1); expect(e.wege[0].nr).toBe(1); expect(e.wege[0].personen.map((p) => p.wann)).toEqual(["morgen", expect.stringContaining("25.12.2026")]);
  });
  it("andere Person, andere Stunden oder anderes Fahrzeug : beide Wege bleiben", () => {
    expect(fall([weg(1, [s(DO, "a"), s(FR, "b")]), weg(2, [s(DO, "b"), s(FR, "c")])]).wege).toHaveLength(2);
    expect(fall([weg(1, [s(DO, "a"), s(FR, "b")]), weg(2, [s(DO, "b"), s(FR, "a")], 8)]).wege).toHaveLength(2);
  });
  it("ein Tag nur mit neuem Fahrzeug : es steht da, dass niemand Neues kommt", () => {
    const w = fall([weg(1, [s(DO, "a"), { ...FR, text: "Fahrzeug für „Übung“", person: "Person F", personId: "f", fahrzeug: "Bus 5", fahrzeugId: "b5", zuBestaetigen: [] }])]).wege[0];
    expect(w.fahrzeug).toMatch(/^Bus 5, fährt Person F · Fr 25\.12\.2026: nur das Fahrzeug würde wechseln, keine neue Person$/);
  });
  it("eine Person für alle Tage : kein Tag bei der Person", () => { expect(fall([weg(1, [s(DO, "a"), s(FR, "a")])]).wege[0].personen[0].wann).toBe(undefined); });
});
it("überfällig zuerst ; bei gleicher Schicht der größere Verlust", () => {
  const f = (id, fristIso, stunden, tagText) => ({ id, sorte: "Stelle unbesetzt", titel: id, zustaendig: "einsatzleiter", fristIso, stunden, optionen: [], folgen: [{ was: `„Übung“, ${tagText}, 07:00–15:00 Uhr`, stunden: 8 }] }), DOt = "Do 24.12.2026", FRt = "Fr 25.12.2026";
  const r = entscheidungen({ FAELLE: { faelle: [f("klein", "2026-12-24T07:00", 8, DOt), f("gross", "2026-12-24T07:00", 24, DOt), f("spaet", "2026-12-23T07:00", 8, FRt)] }, jetzt: Date.parse("2026-12-23T10:00:00Z"), minuteVon: (t, u) => MIN(`${t}T${u}:00+01:00`) });
  expect(r.offen.map((e) => [e.id, e.gruppe])).toEqual([["spaet", 0], ["gross", 0], ["klein", 0]]);
});
