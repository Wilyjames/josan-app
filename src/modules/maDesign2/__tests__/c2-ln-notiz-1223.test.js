// 23.12.2026 — Der abgelehnte LN auf der Karte nennt Grund UND Notiz des Büros. Erfundene Daten.
import { describe, expect, it } from "vitest";
import { lnAblehnText } from "../stunden/gemeldet.js";
describe("lnAblehnText", () => {
  it("Grund und Notiz, nur einer davon, keiner", () => {
    expect(lnAblehnText({ motiv: "Unleserlich", note: "Unterschrift fehlt" })).toBe(": Unleserlich — Unterschrift fehlt");
    expect(lnAblehnText({ motiv: "Unleserlich" })).toBe(": Unleserlich");
    expect(lnAblehnText({ note: "Unterschrift fehlt" })).toBe(": Unterschrift fehlt");
    expect(lnAblehnText({})).toBe(""); expect(lnAblehnText(null)).toBe("");
  });
});
