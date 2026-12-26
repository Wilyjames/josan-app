// SMART-1 · 25.12.2026 — « Freitag », gesagt an einem Freitag : eine Regel für Karten, Antworten und Leser. Alles erfunden.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js"; import { KARTE } from "./_lies1225.js";
import { wochentagHeute, mitDatum, tagFragen, mitNaechstem } from "../../modules/assistent/voll1224/wochentagHeute1225.js"; import { tagLesen } from "../../modules/assistent/handelnBueroHilfe.js"; import { bueroBefehl, bueroLesen } from "../../modules/assistent/handelnBuero.js"; import { gewacht, kartenText } from "../../modules/assistent/voll1224/kartenWache.js"; import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
const FR = new Date("2026-12-18T10:00:00+01:00"), MO = new Date("2026-12-14T10:00:00+01:00");
beforeAll(() => _readFromFuerBank(KARTE)); afterAll(() => _readFromFuerBank(null));
describe("der Wochentag von heute", () => {
  it("offen ist nur der nackte Wochentag", () => {
    expect(wochentagHeute("Plane Max am Freitag ein", FR)).toEqual({ wort: "Freitag", heute: "18.12.2026", dann: "25.12.2026" });
    for (const s of ["Plane Max am Samstag ein", "bis nächsten Freitag", "heute, Freitag", "Freitag, 18.12.", "jeden Freitag", "letzten Freitag", "diesen Freitag", "von Freitag bis Sonntag", "freitags", "der Freitagsbericht", "Freitag in KW 52", ""]) expect(wochentagHeute(s, FR), s).toBe(null);
    expect(wochentagHeute("Plane Max am Freitag ein", MO)).toBe(null);
  });
  it("das Datum steht an der Stelle des Wochentags", () => {
    const w = wochentagHeute("Freitag", FR); expect(["Max hat Freitag frei", "bis Freitag", "bis zum Freitag", "ab Freitag", "Freitag frei", "den Freitag streichen"].map((s) => mitDatum(s, w, w.dann))).toEqual(["Max hat am 25.12.2026 frei", "bis 25.12.2026", "bis zum 25.12.2026", "ab 25.12.2026", "Am 25.12.2026 frei", "den 25.12.2026 streichen"]);
  });
  it("die Leser : « nächsten Freitag » ist nie heute, « Freitag » bleibt", () => { expect([tagLesen("Freitag", FR), tagLesen("nächsten Freitag", FR), tagLesen("kommenden Freitag", FR), tagLesen("nächsten Freitag", MO)]).toEqual(["2026-12-18", "2026-12-25", "2026-12-25", "2026-12-18"]); });
});
describe("ein Auftrag fragt, mit zwei Knöpfen", () => {
  const K = { drole: "chefin", person: { name: "Muster Büro" } }, karte = async (s, jetzt) => { const o = { welt: { ...welt(), jetzt }, kontext: K, jetzt }, b0 = bueroBefehl(s, o), b = b0 && await bueroLesen(b0, o); return { b, g: b && gewacht([s], b, o) }; };
  const S = "Weise dem Fuhrpark eine Aufgabe zu: Reifen bestellen, bis Freitag";
  it("am Freitag : keine Karte, zwei Knöpfe ; jeder Knopf führt zu genau seinem Tag, ohne zweite Frage", async () => {
    const { b, g } = await karte(S, FR); expect(b && b.auftrag).toBeTruthy(); expect(g.blockiert).toBe(true); expect(g.antwort.saetze[0].text).toBe("Heute ist Freitag. Welchen Tag meinst du?"); expect(g.antwort.vorschlaege.map((v) => v.text)).toEqual(["Heute, 18.12.", "Nächsten Freitag, 25.12."]);
    for (const [i, v] of g.antwort.vorschlaege.entries()) { const r = await karte(v.frage, FR); expect(r.g.antwort, v.frage).toBeFalsy(); expect(kartenText(r.b)).toContain(["18.12.", "25.12."][i]); }
  });
  it("an einem anderen Tag : die Karte, ohne Frage", async () => { const { g } = await karte(S, MO); expect(g.antwort).toBeFalsy(); });
  it("die Uhrzeit ist heute vorbei : keine Frage", () => { expect(tagFragen("Erinnere mich Freitag um 8", "25.12.2026 08:00", FR)).toBe(null); expect(tagFragen("Erinnere mich Freitag um 15 Uhr", "18.12.2026 15:00", FR).vorschlaege).toHaveLength(2); });
});
describe("eine Frage bekommt ihre Antwort und einen Knopf", () => {
  const f = (t, art = "antwort") => ({ art, saetze: [{ text: t }] });
  it("heute beantwortet, « Nächsten Freitag » daneben", () => { expect(mitNaechstem("Wer arbeitet am Freitag?", f("Freitag, 18.12.2026: 3 Personen"), FR).vorschlaege).toEqual([{ text: "Nächsten Freitag, 25.12.", frage: "Wer arbeitet am 25.12.2026?" }]); });
  it("sonst dieselbe Antwort", () => { for (const [s, x, j] of [["Wer arbeitet heute?", f("heute 3"), FR], ["Wer arbeitet am Freitag?", f("18.12.2026"), MO], ["Wer arbeitet am Freitag?", f("Welche Baustelle?", "praezisierung"), FR], ["Was heißt Freitag?", f("Ein Wochentag"), FR]]) expect(mitNaechstem(s, x, j), s).toBe(x); });
});
