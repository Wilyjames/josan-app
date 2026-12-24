// MA-2 · 23.12.2026 — M6 : um 12:00 sagte das Telefon noch « sonst fällt deine Fahrt weg », die Fahrt war längst gemacht. Welt erfunden.
import { it, expect } from "vitest";
import { maKette, naechsterSchritt, schichtBegonnen } from "../../modules/maHeute/maKette.js";
const S = { datum: "2026-12-23", von: "07:00", ort: "Musterstadt Gbf", duFaehrst: true }, um = (h, t = 23) => new Date(2026, 11, t, h);
const k = (jetzt, fs = "fehlt", ablauf = []) => maKette({ schicht: S, fahrt: null, fahrzeug: { kennzeichen: "XX-UE 1" }, fuehrerschein: { status: fs }, unterkunft: null, material: [], dokumente: { ablauf, unterschreiben: 0, aushaenge: 0 }, heute: "2026-12-23", jetzt });
const fahrt = (x) => x.glieder.find((g) => g.id === "fahrt");
it("vor der Schicht wie bisher ; danach steht die Fahrt nicht mehr auf dem Spiel, der Führerschein fehlt weiter", () => {
  expect(fahrt(k(um(6))).hinweis).toBe("Bitte vorzeigen, sonst fällt deine Fahrt am Mi 23.12. weg."); expect(fahrt(k(null))).toEqual(fahrt(k(um(6))));
  for (const fs of ["fehlt", "abgelaufen"]) { const g = fahrt(k(um(12), fs)); expect(g.stand).toBe("gefahr"); expect(g.hinweis + g.aktion.sub).not.toMatch(/fällt/); expect(naechsterSchritt(k(um(12), fs)).sub).toBe("Bevor du wieder fährst"); }
});
it("die laufende Schicht fällt nicht mehr weg, die nächste schon", () => {
  const ab = (t, sperrt = true) => [{ name: "Sehtest", bis: "2026-12-22", schichtTage: t, sperrt }], dok = (x) => x.glieder.find((g) => g.id === "dokumente").wert;
  expect(dok(k(um(6), "gueltig", ab(["2026-12-23", "2026-12-24"])))).toContain("am Mi 23.12. fällt weg (und 1 weitere Schicht)");
  expect(dok(k(um(12), "gueltig", ab(["2026-12-23", "2026-12-24"])))).toContain("am Do 24.12. fällt weg"); expect(dok(k(um(12), "gueltig", ab(["2026-12-23"])))).not.toContain("fällt weg");
  // C2-SPERRE (23.12.) : ohne eingeschaltete Sperre fällt keine Schicht weg
  const ohne = dok(k(um(6), "gueltig", ab(["2026-12-23", "2026-12-24"], false))); expect(ohne).toContain("deine Schicht bleibt geplant"); expect(ohne).not.toContain("fällt");
});
it("Nachtschicht und fehlende Uhrzeit", () => { expect(schichtBegonnen({ datum: "2026-12-23", von: "22:00" }, um(12))).toBe(false); expect(schichtBegonnen({ datum: "2026-12-23", von: "22:00" }, um(2, 24))).toBe(true); expect(schichtBegonnen({ datum: "2026-12-23", von: "" }, um(12))).toBe(false); });
