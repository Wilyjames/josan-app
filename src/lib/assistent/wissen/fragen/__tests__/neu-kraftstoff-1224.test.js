// S1-FRAGEN · zwanzig neue Fragen für den Kraftstoff (24.12.), wie man spricht : ein Test je Frage. Erfundene Namen und Beträge.
import { describe, it, expect } from "vitest";
import { jede, frag, text, mit } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";

const Q = (f) => { const m = structuredClone(welt().fragen.kraftstoff.wert); f(m.anfragen); return mit("kraftstoff", m); };
describe("Kraftstoff", () => {
  jede("kraftstoff", [
    ["wer hat heut getankt", "fuel-f20", "Mittwoch, 16.12.2026"], ["Wer will tanken?", "fuel-f1", "1 Tankanfrage wartet"], ["Welche Anfragen muss ich entscheiden?", "fuel-f1", "1 Tankanfrage wartet auf eine Entscheidung"], ["Wie viel Liter haben wir im Dezember getankt?", "fuel-f8", "Dezember 2026: Die Liter sind nicht eingetragen"], ["Was hat das Tanken im Dezember gekostet?", "fuel-f4", "Kraftstoff für 105,00 € ist genehmigt"],
    ["Wer hat den Beleg vergessen?", "fuel-f2", "1 Tankbeleg fehlt"], ["Welches Auto schluckt am meisten?", "fz-f15", "Der Verbrauch ist bei keinem Fahrzeug eingetragen"], ["Wer hat ohne Anfrage getankt?", "koo-f7", "Wer ohne Anfrage tankt, sieht die App nicht"], ["Wie teuer war der Liter?", "fuel-f8", "Die Liter sind nicht eingetragen"], ["Welche Belege sind nicht lesbar?", "fuel-f10", "Kein Tankbeleg ist schwer lesbar"],
    ["Wer tankt zu oft?", "fuel-f6", "Alle gleich oft"], ["Wie viel hat Max Muster vertankt?", "fuel-f6", "Max Muster hat 1 genehmigte Tankanfrage"], ["Welche Anfrage ist die älteste?", "fuel-f1", "1 Tankanfrage wartet"], ["Wer hat eine Tankkarte?", "koo-f7", "Eine Liste der Tankkarten führt die App nicht"], ["Was haben wir letzten Monat für Diesel bezahlt?", "fuel-f4", "November 2026"],
    ["Welche Baustelle hat am meisten Sprit gekostet?", "fuel-f4", "Am meisten Kraftstoff kostet Bahnhof Muster"], ["Ist eine Anfrage abgelehnt worden?", "fuel-f9", "Keine Tankanfrage ist abgelehnt"], ["Qui a fait le plein hier ?", "fuel-f6", "Dienstag, 15.12.2026"], ["Wie viele Belege kamen diese Woche?", "fuel-f10", "KW 51"], ["Wer hat am Wochenende getankt?", "fuel-f20", "Wochenende (12.12.2026 und 13.12.2026)"],
  ]);
  it("Liter : eingetragen oder vom Beleg ; eine unsichere Menge zählt nicht, und die Antwort sagt « mindestens »", () => {
    const w = () => Q((A) => { A[1].liter = 20; A[2].beleg.ocrTickets = [{ menge: "12,5", unsicher: [] }]; A[3].beleg.ocrTickets = [{ menge: "99", unsicher: ["menge"] }]; });
    expect(text(frag("kraftstoff", "Wie viel Liter haben wir im Dezember getankt?", w()))).toMatch(/mindestens 32,5 Liter, aus 2 Anfragen[\s\S]*Bei 1 Anfrage steht keine Menge/); expect(frag("kraftstoff", "Wie teuer war der Liter?", w()).antwort.kopf).toContain("im Schnitt 1,60 € je Liter, aus 1 Beleg");
  });
  it("abgelehnt, eingegangen, schwer lesbar", () => {
    const w = () => Q((A) => { A[0].status = "abgelehnt"; A[3].beleg.createdAt = "2026-12-15T10:00:00Z"; A[3].beleg.ocrNichtGelesen = [{ datei: "x", ticket: true }]; });
    expect(text(frag("kraftstoff", "Welche Anfragen wurden abgelehnt?", w()))).toContain("Max Muster: Bahnhof Muster, 16.12.2026"); expect(text(frag("kraftstoff", "Wie viele Belege kamen diese Woche?", w()))).toMatch(/1 Tankbeleg ist eingegangen[\s\S]*Anna Musterfrau: am 15.12.2026[\s\S]*Bei 1 Beleg steht kein Tag/); expect(text(frag("kraftstoff", "Welche Belege sind nicht lesbar?", w()))).toContain("1 Tankbeleg ist schwer lesbar");
  });
  it("kein Betrag einer Person, ohne Recht das Recht, nicht gelesen nie null", () => { expect(text(frag("kraftstoff", "Wie viel hat Max Muster vertankt?"))).not.toContain("€"); expect(frag("lohn", "Wie viele Liter haben wir im Dezember getankt?").refus).toBeFalsy(); expect(frag("lnb", "Wie viele Liter haben wir im Dezember getankt?").refus.code).toBe("kein_recht"); expect(frag("kraftstoff", "Ist eine Anfrage abgelehnt worden?", mit("kraftstoff", null)).antwort.gemessen).toBe(false); });
});
