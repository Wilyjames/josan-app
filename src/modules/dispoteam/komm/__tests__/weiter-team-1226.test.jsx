// 26.12.2026 · VIER APPS, die Seite von Team (MA-1). ERFUNDENE Namen.
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { createElement as h } from "react"; import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js"; import { VIER_APPS_SCHALTER } from "../../../../lib/vierApps/schalter.js"; import { stelleMerken } from "../../../../lib/zwilling/rueckStelle1225.js";
import { dtZielFaden } from "../../logic.js"; import { entwurfFuer, sachenVon, stelleLesen, stelleZeile, tagImText } from "../weiterTeam.js"; import { TeamAnkunft, WeiterChat, WeiterNachricht } from "../WeiterTeam.jsx"; import { rueckNehmen, zeileFuer } from "../weiterTeamHaken.js";
const data = { weeks: [{ tag: "KW 52", monday: "2026-12-21", blocks: [{ titles: ["Musterstadt Gbf", "Musterstadt Gbf"] }, { titles: ["", "Musterstadt Gbf Nord"] }] }],
  stammdaten: { mitarbeiter: [{ id: "m1", name: "Bruno Probst-Probe" }, { id: "m2", name: "Gesa Platzhalter" }, { id: "m3", name: "Gesa Platzhalter" }, { id: "m4", name: "Koch" }] } };
const am = "2026-12-23T09:00:00Z", von = (text, mehr = {}) => sachenVon({ text, ts: am, ...mehr }, { data });

describe("wovon eine Nachricht spricht", () => {
  it("die Baustelle mit dem längsten Namen, am genannten Tag", () => {
    expect(von("Morgen fehlt in Musterstadt Gbf Nord einer")).toEqual([{ art: "baustelle", id: "", name: "Musterstadt Gbf Nord", tag: "2026-12-24" }]);
    expect(von("musterstadt gbf am 22.12. ist fertig")[0]).toEqual({ art: "baustelle", id: "", name: "Musterstadt Gbf", tag: "2026-12-22" });
  });
  it("eine Person nur mit vollem Namen, auch « Nachname, Vorname » ; zwei gleiche Namen : keine", () => {
    expect(von("Bruno Probst-Probe ist krank")).toEqual([{ art: "person", id: "mitarbeiter:m1", name: "Bruno Probst-Probe", tag: "" }]); expect(von("Probst-Probe Bruno heute nicht da")[0]).toMatchObject({ id: "mitarbeiter:m1", tag: "2026-12-23" });
    for (const t of ["Gesa Platzhalter kommt", "Der Koch ist da", "Probst-Probe kommt", "Musterstadt Gbfx", "Danke dir!", ""]) expect(von(t), t).toEqual([]);
  });
  it("Person und Baustelle : beide, in der Reihenfolge des Satzes", () => { expect(von("Bruno Probst-Probe soll nach Musterstadt Gbf").map((s) => s.art)).toEqual(["person", "baustelle"]); });
  it("ein Verweis geht vor, mit seinem Kasten und seinem Tag ; zurückgenommen : nichts", () => {
    expect(von("Bruno Probst-Probe", { verweis: { typ: "schicht", id: "KW 52|1|1", label: "x" } })).toEqual([{ art: "schicht", id: "schicht:2026-12-21:1-1", name: "Musterstadt Gbf Nord", tag: "2026-12-22" }]);
    expect(von("", { verweis: { typ: "baustelle", id: "KW 52|0", label: "x" } })[0]).toMatchObject({ art: "baustelle", name: "Musterstadt Gbf", tag: "2026-12-21" }); expect(von("Bruno Probst-Probe", { zurueckgezogen: true })).toEqual([]);
  });
  it("der Tag : Datum, Wort, Wochentag ; « Guten Morgen » ist keiner, « 02.01. » im Dezember liegt im neuen Jahr", () => {
    for (const [t, soll] of [["am 5.1.2027", "2027-01-05"], ["am 02.01.", "2027-01-02"], ["31.02.2026", ""], ["Guten Morgen", ""], ["heute Morgen", "2026-12-23"], ["übermorgen", "2026-12-25"], ["am Montag", "2026-12-28"], ["Mittwoch", "2026-12-23"], ["letzten Montag", ""], ["um 7.30 Uhr", ""], ["ohne", ""]]) expect(tagImText(t, "2026-12-23"), t).toBe(soll);
  });
});

it("der Entwurf nennt die Sache ; was der Chat schon ist, nicht noch einmal", () => {
  const b = { art: "baustelle", id: "", name: "Musterstadt Gbf", tag: "2026-12-21" }, p = { art: "person", id: "mitarbeiter:m1", name: "Bruno Probst-Probe", tag: "" };
  expect([entwurfFuer(b, "team"), entwurfFuer(b, "bs:1"), entwurfFuer(p, "ma:m1"), entwurfFuer(p, "alle"), entwurfFuer({ ...p, tag: "2026-12-21" }, "ma:m1")]).toEqual(["Zu Musterstadt Gbf, 21.12.2026: ", "Zum 21.12.2026: ", "", "Zu Bruno Probst-Probe: ", "Zum 21.12.2026: "]);
});
it("Stelle und Faden kommen heil zurück ; « dm:… » bleibt « dm:… »", () => {
  expect(stelleLesen(stelleZeile("g:7", "a|b"))).toEqual({ faden: "g:7", nachricht: "a|b" }); expect([stelleLesen("ln:x"), stelleLesen(null)]).toEqual([null, null]);
  expect([dtZielFaden("dm:a@x.test"), dtZielFaden("a@x.test")]).toEqual(["dm:a@x.test", "dm:a@x.test"]);
});
describe("Schalter", () => {
  beforeEach(() => stelleMerken(null)); afterEach(() => schalterLeserSetzen(null));
  it("aus : kein Zeichen mehr auf dem Bildschirm", () => { schalterLeserSetzen(() => ({})); const s = { art: "baustelle", name: "Musterstadt Gbf" }; expect([h(TeamAnkunft, { faden: "team" }), h(WeiterChat, { sache: s, faden: "bs:1" }), h(WeiterNachricht, { m: { text: "Musterstadt Gbf", ts: am }, data })].map((x) => renderToStaticMarkup(x))).toEqual(["", "", ""]); expect([zeileFuer("team", "1"), rueckNehmen()]).toEqual([undefined, null]); });
  it("an : die Nachricht trägt ihre Stelle", () => { schalterLeserSetzen(() => ({ [VIER_APPS_SCHALTER]: "an" })); expect(zeileFuer("team", "1")).toBe("team|team|1"); });
});
