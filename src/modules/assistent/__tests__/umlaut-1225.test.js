// 25.12.2026 (S2) — « \b » greift vor ä, ö, ü nie : keine Regel von Wily darf ein Wort damit verlieren. Umbau : node scripts/wily-tafel-1225/umlaut.mjs. NAMEN ERFUNDEN.
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { ORDNER, dateien, umbauen } from "../../../../scripts/wily-tafel-1225/umlaut.mjs";
import { nennt, projektFinden } from "../voll1224/projektHilfe.js";
import { dauerAusSatz } from "../../../lib/assistent/dauerSatz.js";

describe("Umlaut am Wortanfang", () => {
  it("keine Stelle mehr, an der \\b vor einem Umlaut steht", () => { expect(ORDNER.flatMap(dateien).filter((p) => umbauen(fs.readFileSync(p, "utf8")).n)).toEqual([]); });
  it("der Umbau trifft das Wort und lässt den Rest", () => {
    const r = umbauen(String.raw`/\b(?:setz|änder\p{L}*)/iu`); expect(r.n).toBe(1); const re = new RegExp(r.text.slice(1, -3), "iu");
    expect(["Änder das", "bitte ändere das", "setz das"].map((s) => re.test(s))).toEqual([true, true, true]); expect(re.test("besetz")).toBe(false);
    expect(umbauen(r.text).n).toBe(0); expect(umbauen(String.raw`/\b(?:setz|leg)\b/`).n).toBe(0);
  });
});
describe("Namen, wie man sie sagt", () => {
  it("« Musterstadt » nennt « Musterstadt Gbf », ein Allerweltswort nennt nichts", () => {
    expect(nennt("Setz den Leistungsnachweis Musterstadt auf dringend", "Musterstadt Gbf")).toBe(true); expect(nennt("Leg das Projekt an", "Projekt Übung Eins")).toBe(false); expect(nennt("nach Testdorf", "Musterstadt Gbf")).toBe(false);
  });
  it("ein Projekt über den Kunden, nur wenn es eines ist", () => {
    const P = [{ id: 1, titel: "Projekt Übung Eins", kunde: "Kunde Eins" }, { id: 2, titel: "Projekt Übung Zwei", kunde: "Kunde Zwei" }, { id: 3, titel: "Projekt Übung Drei", kunde: "Kunde Zwei" }];
    expect(projektFinden("Bereite den Kundentermin für Kunde Eins vor", P).projekt.id).toBe(1); expect(projektFinden("Termin für Kunde Zwei", P).mehrere.length).toBe(2);
    expect(projektFinden("Erfasse einen Nachtrag für Projekt Übung Eins", P).projekt.id).toBe(1);
  });
  it("ein Dauerauftrag darf eine Frage stellen", () => { for (const s of ["Sag mir jeden Tag um 7 Uhr: Wer fehlt heute?", "Jeden Tag um 7 Uhr: Wer fehlt heute?"]) expect(dauerAusSatz(s)).toMatchObject({ satz: "Wer fehlt heute?", rhythmus: { taeglich: true, uhrzeit: "07:00" } }); expect(dauerAusSatz("Jeden Montag um 8 Uhr wer?")).toBe(null); });
});
