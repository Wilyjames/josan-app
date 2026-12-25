// S2 25.12.2026 — un jour passé écrit avec son année se lit ; ce qui est cassé au Lager ne se met sur le dos de personne ; une question ouverte n'avale pas l'ordre suivant.
import { describe, it, expect } from "vitest";
import { tageIm } from "../voll1224/planFrei.js";
import { klarSatz } from "../voll1224/klarSatz1225.js";
const jetzt = new Date("2026-12-25T09:00:00Z");
describe("Datum mit Jahr", () => {
  it("« vom 23.12.2026 » ist der 23.12., auch wenn er vorbei ist", () => { expect(tageIm("Nimm den Leistungsnachweis Beispielhausen vom 23.12.2026 an", jetzt)).toEqual(["2026-12-23"]); });
  it("ein Tag, den es nicht gibt, bleibt ungelesen", () => { expect(tageIm("am 31.02.2026", jetzt)).toEqual([]); });
  it("ein kommender Tag bleibt, wie er war", () => { expect(tageIm("am 28.12.2026", jetzt)).toEqual(["2026-12-28"]); });
});
describe("Urlaubsverfall", () => { it("der Name bleibt im Satz, damit Wily sagen kann: nur für alle", () => { expect(klarSatz("Setz den Urlaubsverfall von Alba Testmann aus: falsch gebucht", "verwaltung")).toContain("Alba Testmann"); }); });
describe("Sätze aus der gebauten App (S2 25.12., zweite Runde)", () => {
  it("« 3 Stunden vom Konto ab » bleibt ein Minus, mit seinem Grund, auch beim zweiten Lesen", async () => {
    const { klartext } = await import("../voll1224/klartext1225.js"); const z = { welt: { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Cleo Musterfeld" }] }, weeks: [] } }, kontext: { drole: "lohn" }, jetzt };
    const eins = klartext("Buch Cleo Musterfeld 3 Stunden vom Arbeitszeitkonto ab: zu wenig gearbeitet", z); expect(eins).toBe("Korrigier das Zeitkonto von Cleo Musterfeld um -3 Stunden: zu wenig gearbeitet"); expect(klartext(eins, z) || eins).toBe(eins);
  });
});
