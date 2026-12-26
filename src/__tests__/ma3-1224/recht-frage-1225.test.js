// MA-3 · 26.12.2026 (SMART-1, COORD) : eine Frage außerhalb des Bereichs bekommt eine Antwort, wer es weiß, und den Knopf « Ja, fragen » (er hängt am Code kein_recht, AssistentFrage).
import { it, expect } from "vitest"; import { frag, mit } from "../../lib/assistent/wissen/fragen/__tests__/hilfe-neu-1224.js"; import { welt } from "../../lib/assistent/wissen/fragen/__tests__/welt.js";
it("« wessen Vertrag läuft aus », Teamleiter : Wily sagt, wer es sieht, und kann es weitergeben ; die Verwaltung bekommt die Antwort", () => {
  const v = { ...structuredClone(welt().fragen.verwaltung.wert) }, w = mit("verwaltung", v), e = frag("teamleiter", "Wessen Vertrag läuft aus?", w);
  expect(e.refus && e.refus.code).toBe("kein_recht"); expect(e.refus.nur).toContain("verwaltung"); expect(e.refus.nur).not.toContain("teamleiter"); expect(e.refus.text).toMatch(/Sehen können es: Verwaltung/u);
  expect(frag("verwaltung", "Wessen Vertrag läuft aus?", w).refus).toBeFalsy();
});
