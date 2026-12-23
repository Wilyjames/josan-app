// A3-PERSONAL (23.12.2026) — ohne Sperre kein Blockieren : die Farbe und das Wort eines abgelaufenen Nachweises. Erfundene Personen.
import { describe, it, expect, afterEach } from "vitest";
import { nichtPlanbar } from "../logic.js";
import { nachweisSperrt, nachweisFarbe } from "../nachweisSperrt1223.js";
import { nachweisLage } from "../personalLage.js";
import * as F from "../../../data/backendFlag.js";

const JETZT = new Date("2026-12-23T12:00:00Z"), H = "2026-12-23";
const LEUTE = [{ id: "m1", name: "Alba Beispiel", funktionen: ["Sipo"] }];
const DOK = [{ id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-12-01", pruefung: "geprueft" }];
const typ = (extra) => [{ id: "t1", name: "Probe-Schein", kategorie: "schein", warnungTage: [30], ...extra }];
const frage = (typen) => nachweisSperrt(nichtPlanbar(LEUTE, DOK, typen, {}, JETZT));
const bald = [{ ...DOK[0], typName: "Probe-Schein", maName: "Alba Beispiel", status: "abgelaufen" }];

describe("abgelaufener Nachweis", () => {
  afterEach(() => F._readFromFuerBank({}));
  it("der allgemeine Schalter ist aus : nichts sperrt, alles ist Erinnerung", () => {
    F._readFromFuerBank({ "plansperre.haupt_1223": "aus" }); expect(frage(typ({ pflicht: true }))(DOK[0])).toBe(false);
  });
  it("ohne Sperre : Erinnerung, orange ; mit Sperre : rot", () => {
    expect(frage(typ({}))(DOK[0])).toBe(false); expect(nachweisFarbe("rot", "abgelaufen", false)).toBe("orange");
    expect(frage(typ({ pflicht: true }))(DOK[0])).toBe(true); expect(nachweisFarbe("rot", "abgelaufen", true)).toBe("rot");
    expect(frage(typ({ voraussetzungFuerFunktionen: ["Sipo"] }))(DOK[0])).toBe(true);
  });
  it("eine Sperre für eine andere Funktion sperrt diese Person nicht", () => {
    expect(frage(typ({ voraussetzungFuerFunktionen: ["Sakra"] }))(DOK[0])).toBe(false);
  });
  it("für das Profil verdeckt : kein Urteil, die Farbe bleibt", () => {
    expect(frage(typ({}))({ ...DOK[0], maskiert: true })).toBe(null); expect(nachweisFarbe("rot", "abgelaufen", null)).toBe("rot");
    expect(nachweisSperrt([{ id: "m1", gruende: [{ motiv: "abgelaufen" }] }])(DOK[0])).toBe(null);
  });
  it("die erste Ansicht nennt beide Ursachen getrennt und behauptet ohne Sperre keine Sperrung", () => {
    const ohne = nachweisLage({ bald, sperrt: frage(typ({})), heute: H }).faelle, mit = nachweisLage({ bald, sperrt: frage(typ({ pflicht: true })), heute: H }).faelle;
    expect(ohne.map((f) => f.id)).toEqual(["nw|erinnerung"]); expect(ohne[0].folge).toContain("Niemand ist deshalb gesperrt"); expect(ohne[0].anzahl).toBe(ohne[0].liste.length);
    expect(mit.map((f) => f.id)).toEqual(["nw|ohne_schicht"]);
  });
});
