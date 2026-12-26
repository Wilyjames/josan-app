// Der gesetzliche Mindestlohn als Hinweis (Z4, 26.12.2026, Schlüssel lohn:mindestlohn_hinweis_1226) : 13,90 € in 2026, 14,60 € ab 01.01.2027 (§ 1 MiLoV5).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
const K = vi.hoisted(() => ({ an: new Set(), karte: { "lohn:einstellungen": "ein" } }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterAn: (k) => K.an.has(k), readFromKarte: () => K.karte }));
import { mindestlohnAm, unterMindestlohn, MINDESTLOHN_SCHALTER } from "../../../lib/mindestlohn1226.js";
import { MINIJOB_2027_SCHALTER } from "../../../lib/lnOptimierung.js";
import { lohnEinstellungenAnwenden } from "../../../lib/lohnEinstellungenWirkung.js";
import { eintragFuer } from "../einstellungen/katalog.js";
import { versionPruefen, FEHLER } from "../einstellungen/regel.js";
import { MindestlohnHinweis } from "../stundenlohnFeld.js";
import { lohnSdAmGesetzt, setLohnSdAm } from "../../../lib/lohn.js";
const V = (wert, gueltigAb, schluessel = "hinweis.mindestlohn") => ({ id: gueltigAb, schluessel, wert, gueltigAb, grund: "Probe", ts: "2026-12-26T10:00:00Z" });
const fest = (s) => () => s, hinweis = (p) => renderToStaticMarkup(<MindestlohnHinweis maId="m1" feld="std" {...p} />).replace(/\u00a0/gu, " ");
beforeEach(() => { K.an.clear(); lohnEinstellungenAnwenden([]); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-26T10:00:00+01:00")); });
afterEach(() => { vi.useRealTimers(); setLohnSdAm(null); });
describe("Mindestlohn", () => {
  it("die Zahlen des Gesetzes ; ein Mensch geht vor, ab seinem Monat", () => {
    expect(["2026-12-31", "2027-01-01", "2028-05"].map(mindestlohnAm)).toEqual([13.9, 14.6, 14.6]);
    lohnEinstellungenAnwenden([V(15.2, "2028-01")]); expect(["2027-12-31", "2028-01-01"].map(mindestlohnAm)).toEqual([14.6, 15.2]);
  });
  it("aus : kein Hinweis, nicht einstellbar, wie bisher", () => {
    expect(unterMindestlohn(fest(10), "2026-12-26")).toBe(null); expect(hinweis({ wert: 10 })).toBe("");
    expect(eintragFuer("hinweis.mindestlohn").standard).toBe("nicht gesetzt"); expect(versionPruefen({ schluessel: "hinweis.mindestlohn", wert: 14, gueltigAb: "2027-01", grund: "x" }).fehler).toEqual([FEHLER.NICHT_EINSTELLBAR]);
  });
  it("an : heute darunter, ab Januar darunter, genau darauf, leer", () => {
    K.an.add(MINDESTLOHN_SCHALTER);
    expect(unterMindestlohn(fest(13), "2026-12-26")).toEqual({ grenze: 13.9, ab: "" });
    expect(unterMindestlohn(fest("14,00"), "2026-12-26")).toEqual({ grenze: 14.6, ab: "2027-01-01" });
    for (const s of [14.6, 16, 0, "", null, undefined]) expect(unterMindestlohn(fest(s), "2026-12-26")).toBe(null);
  });
  it("der Satz am Schirm : nennt Tag und Grenze ; ein Zusatz ist kein Stundensatz", () => {
    K.an.add(MINDESTLOHN_SCHALTER);
    expect(hinweis({ wert: 14 })).toMatch(/ab 01\.01\.2027 unter Mindestlohn \(14,60 €\)/); expect(hinweis({ wert: 13 })).toMatch(/title="unter Mindestlohn \(13,90 €\)".*<span>Mindestlohn<\/span><span>13,90 €<\/span><\/small>/); expect(hinweis({ wert: 1, feld: "zusatz:150" })).toBe("");
  });
  it("ist die Erhöhung ab Januar schon eingetragen, warnt nichts", () => {
    K.an.add(MINDESTLOHN_SCHALTER); setLohnSdAm((sd, tag) => (tag >= "2027-01-01" ? { ...sd, loehne: { m1: { std: 14.6 } } } : sd)); expect(lohnSdAmGesetzt()).toBe(true); expect(hinweis({ wert: 14 })).toBe("");
  });
  it("an : der Lohn setzt die Zahl mit Datum ; dieselbe Zahl noch einmal wird abgelehnt", () => {
    K.an.add(MINDESTLOHN_SCHALTER); const e = { schluessel: "hinweis.mindestlohn", gueltigAb: "2027-01", grund: "Gesetz", bestaetigt: true };
    expect(versionPruefen({ ...e, wert: "15,00" }).version.wert).toBe(15); expect(versionPruefen({ ...e, wert: 14.6 }).fehler).toEqual([FEHLER.GLEICH]);
    expect(eintragFuer("hinweis.mindestlohn").standard.replace(/\u00a0/gu, " ")).toBe("13,90 €, ab 01.01.2027 14,60 €");
  });
  it("Minijob-Grenze : im Januar gilt 633, 603 bleibt wählbar", () => {
    K.an.add(MINIJOB_2027_SCHALTER); const e = { schluessel: "minijob.grenze", gueltigAb: "2027-01", grund: "Probe", bestaetigt: true };
    expect(versionPruefen({ ...e, wert: 603 }).version.wert).toBe(603); expect(versionPruefen({ ...e, wert: 633 }).fehler).toEqual([FEHLER.GLEICH]);
  });
});
