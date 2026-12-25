// S1 25.12 (Prüfung von Z0) : zwei Karten, deren « Ja » etwas anderes tat als gemeint.
import { it, expect } from "vitest"; import { geradeRuecken, letzterTag } from "../../modules/assistent/voll1224/geradeRuecken1225.js";
const jetzt = new Date("2026-12-24T09:00:00Z"), welt = { data: { stammdaten: { mitarbeiter: [{ id: "a", name: "Max Muster" }, { id: "b", name: "Eva Probe" }] }, weeks: [] } }, g = (s) => geradeRuecken(s, { welt, jetzt });
it("wer nicht krank war, bekommt keine neue Abwesenheit, und der Montag ist der vergangene", () => {
  const r = g("Das war falsch mit Max, der war nicht krank, der hatte frei am Montag"); expect(r.kopf).toBe("Max Muster war am 21.12.2026 nicht krank, sondern hatte frei."); expect(r.chips[0].frage).toBe("Storniere die Abwesenheit von Max Muster am 21.12.2026");
  expect(g("Die Krankmeldung von Eva war ein Versehen").frage).toContain("Welcher Tag");
  for (const s of ["Max ist krank", "Max war am Montag krank", "War Max am Montag nicht krank?", "Wer war nicht krank", "Max ist am Montag nicht da", "Max hat am Montag frei"]) expect(g(s), s).toBeNull();
});
it("eine Besprechung ändert nie den Wochenplan", () => {
  const r = g("Verschieb die Besprechung mit Eva von Montag auf Mittwoch"); expect(r.mehr[0]).toContain("Wochenplan"); expect(r.chips.map((c) => c.frage)).toContain("Schick Eva Probe eine Nachricht: Die Besprechung vom 28.12.2026 ist verschoben auf 30.12.2026.");
  expect(g("Sag die Besprechung mit Eva am Montag ab").chips[0].frage).toBe("Schick Eva Probe eine Nachricht: Die Besprechung am 28.12.2026 fällt aus.");
  for (const s of ["Verschieb Eva von Montag auf Mittwoch", "Verschieb den Kundentermin auf Mittwoch", "Schick Eva eine Nachricht: Besprechung am Montag verschoben", "Wann ist die Besprechung?"]) expect(g(s), s).toBeNull();
});
it("der letzte Montag", () => { expect(letzterTag("montag", jetzt)).toBe("2026-12-21"); expect(letzterTag("donnerstag", jetzt)).toBe("2026-12-24"); expect(letzterTag("gestern", jetzt)).toBe("2026-12-23"); });
it("ein gesprochener Stundensatz behält seine Cent", async () => {
  const { betragGesprochen: b } = await import("../../lib/assistent/betragGesprochen1225.js");
  expect(b("Joris kriegt ab Januar 18 fuffzig, trag das ein")).toBe("Joris kriegt ab Januar 18,50 €, trag das ein"); expect(b("setz Linus auf siebzehn achtzig")).toBe("setz Linus auf 17,80 €"); expect(b("Stundenlohn von Eva: neunzehn fünfundsiebzig")).toBe("Stundenlohn von Eva: 19,75 €"); expect(b("setz Max auf 18 Euro fünfzig")).toBe("setz Max auf 18,50 €");
  for (const s of ["Max bekommt 20 Helme", "Eva kriegt am 18 zwanzig Westen", "setz den Treffpunkt auf 18 Uhr dreißig", "Max bekommt ab 1. Januar 18,50 €", "Eva bekommt zwanzig Euro Vorschuss", "wer kriegt zwanzig"]) expect(b(s), s).toBe(s);
});
