// AUDIT 10.11.2026 · URLAUB m5 — Unbestätigt-Board : « Plan noch nicht gesendet — vorher kann er nicht bestätigen »
// à côté de « 8/9 bestätigt » ; « ENTSCHIEDEN (0) » juste au-dessus de « ✓ Bestätigt: 1 · ✕ Abgelehnt: 1 ».
// ROUGE sur d0102ce0b3.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const B = readFileSync(new URL("../components/UnbestaetigtBoard.jsx", import.meta.url), "utf8");

describe("Urlaub m5 · le board ne se contredit plus", () => {
  it("① une réponse déjà là (bestätigt ou abgelehnt) se lit dans la même règle", () => {
    expect(B).toMatch(/const hatGeantwortet = \(z\) => \{ const p = zaehlungPro\.get\(namensSchluessel\(z\.name\)\); return !!\(p && p\.n > 0\) \|\| \(z\.abgelehnt \|\| \[\]\)\.length > 0; \};/);
  });
  it("② « Plan noch nicht gesendet » n'est plus dit à qui a déjà répondu", () => {
    expect(B).toContain('tt(hatGeantwortet(z) ? "Plan-Versand nicht vermerkt — Antworten liegen schon vor" : "Plan noch nicht gesendet")');
    expect(B).not.toMatch(/<i>📤 \{tt\("Plan noch nicht gesendet"\)\}<\/i>/);
  });
  it("③ « vorher kann er nicht bestätigen » non plus", () => {
    expect(B).toMatch(/data-testid="ub-erst-senden">📤 \{tt\(hatGeantwortet\(z\) \? "Erst den Plan senden — die übrigen Schichten bestätigt er danach in der App" : "Erst den Plan senden — vorher kann er nicht bestätigen"\)\}/);
  });
  it("④ le titre de la section dit « Antworten & Entscheidungen », sans le « (0) » des seules décisions", () => {
    expect(B).toContain('{tt("Antworten & Entscheidungen").toLocaleUpperCase(activeLocale())}');
    expect(B).not.toContain('{tt("Entschieden").toLocaleUpperCase(activeLocale())} ({entschiedene.length})');
  });
});
