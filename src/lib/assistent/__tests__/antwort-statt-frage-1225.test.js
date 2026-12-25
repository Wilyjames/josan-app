// Antworten statt zurückfragen (Chef, 25.12.2026 : « même sans IA ça doit pouvoir marcher »). Erfundene Namen, keine KI.
import { describe, expect, it } from "vitest";
import { antwortStattFrage, frageMitZeit, zeitAus } from "../antwortStattFrage1225.js";

const NAH = (...l) => ({ erkannt: true, frage: "wissen:frage_nah", praezisierung: "Das habe ich nicht sicher verstanden. Meintest du:", vorschlaege: l.map((t) => ({ art: "frage", text: t, ersetzen: t })) });
const lesen = (q) => ({ erkannt: true, frage: "x", refus: null, praezisierung: null, antwort: { kopf: `Antwort: ${q}`, zeilen: [], gemessen: true } });

describe("der Tag des Satzes", () => {
  it.each([["Am morgen arbeite", "morgen"], ["wer arbeit übermorgen", "übermorgen"], ["am montag frei", "am Montag"], ["am 28.12. arbeite", "am 28.12."], ["am 25. Dezember schaffe", "am 25. Dezember"], ["nächste woche krank", "nächste Woche"], ["kw 52 offen", "in KW 52"], ["guten morgen", ""], ["wer ist krank", ""]])("%s → %s", (s, z) => expect(zeitAus(s)).toBe(z));
  it("füllt die Lücke der Vorschlagsfrage ; ohne Tag bleibt sie eine Lücke", () => {
    expect(frageMitZeit("Wer arbeitet an einem bestimmten Tag?", "Am morgen arbeite")).toBe("Wer arbeitet morgen?");
    expect(frageMitZeit("Wer arbeitet an einem bestimmten Tag?", "arbeite")).toBe(null);
    expect(frageMitZeit("Wie hoch ist die Abrechnung einer Person?", "abrechnung morgen")).toBe(null);
    expect(frageMitZeit("Wer ist krank?", "krank heute")).toBe("Wer ist krank heute?");
  });
});
describe("Wily antwortet", () => {
  it("der Satz vom Mikrofon : sofort die Antwort, der verstandene Satz und die andere Möglichkeit", () => {
    const e = antwortStattFrage("Am morgen arbeite", NAH("Wer arbeitet an einem bestimmten Tag?", "Wer ist an einem bestimmten Tag frei?"), lesen);
    expect(e.antwort.kopf).toBe("Antwort: Wer arbeitet morgen?"); expect(e.antwort.grenze).toContain("Ich habe „Wer arbeitet morgen?“ verstanden."); expect(e.vorschlaege.map((v) => v.text)).toEqual(["Wer ist morgen frei?"]);
  });
  it("ein Auftrag wird nie erraten", () => { const n = NAH("Wer ist krank?"); expect(antwortStattFrage("Trag Max morgen krank ein", n, lesen)).toBe(n); });
  it("ein genannter Name geht nicht verloren", () => { const e = antwortStattFrage("morgen muster arbeite", NAH("Wer arbeitet an einem bestimmten Tag?"), lesen, { personen: ["Max Muster"] }); expect(e.antwort).toBeFalsy(); expect(e.vorschlaege[0].text).toBe("Wer arbeitet morgen?"); });
  it("kein Recht oder wieder eine Rückfrage : der nächste Vorschlag, sonst die Vorschläge", () => { const e = antwortStattFrage("morgen arbeite", NAH("Wer arbeitet an einem bestimmten Tag?"), () => ({ refus: { code: "kein_recht", text: "" } })); expect(e.frage).toBe("wissen:frage_nah"); });
});
