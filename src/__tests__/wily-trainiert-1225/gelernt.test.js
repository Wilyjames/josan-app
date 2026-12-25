// Was die Leute Wily beibringen, wird zu Übungssätzen : nur Bestätigtes, ohne Gesundheit, ohne echte Namen (scripts/wily-trainiert-1225/gelernt.mjs)
import { describe, it, expect, beforeAll } from "vitest";
import * as leser from "../../lib/assistent/trainiert/leser1225.js"; import { zeilenAus } from "../../../scripts/wily-trainiert-1225/gelernt.mjs";
beforeAll(() => leser.laden());
const K = new Set(["g:po_ersatz", "ma_feierabend"]);
describe("gelernte Sätze", () => {
  it("ziel gilt, jede Marke bekommt ein erfundenes Wort", () => {
    const { zeilen } = zeilenAus([{ satz: "hol wen für ⟦P1⟧ ⟦Z1⟧", ziel: "g:po_ersatz", heisst: "Ersatz für ⟦P1⟧ ⟦Z1⟧", profile: ["buero"], anzahl: 2 }], K);
    expect(zeilen.length).toBeGreaterThan(0); for (const [k, s] of zeilen) { expect(k).toBe("g:po_ersatz"); expect(s).not.toMatch(/[⟦⟧]/u); }
  });
  it("offen, Gesundheit, öfter falsch und Unklares üben nicht", () => {
    const { zeilen, unklar } = zeilenAus([{ satz: "irgendwas neues", stand: "offen", heisst: null }, { satz: "der hat fieber", heisst: "Krank melden" }, { satz: "mach das ding", ziel: "g:po_ersatz", anzahl: 1, falsch: 3 }, { satz: "blubb zeug", heisst: "Dings" }, { satz: "ruf 0171 an", ziel: "g:po_ersatz" }], K);
    expect(zeilen).toEqual([]); expect(unklar.map((u) => u.warum)).toEqual(["Gesundheit", "öfter falsch als richtig", "keine sichere Klasse im Büro", "Zahl ohne Marke"]);
  });
  it("ein Büro-Ziel übt nie die App der Mitarbeiter", () => { expect(zeilenAus([{ satz: "bla bla dings", ziel: "g:po_ersatz", profile: ["mitarbeiter"] }], K).zeilen).toEqual([]); });
});
