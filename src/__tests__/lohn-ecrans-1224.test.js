// 24.12.2026 · Chef : « tu me les remets dans tous les modules ». css:info_unten_1223 avait descendu « Aggregat ablegen » (Lohn-Monat) sous
// la liste et enfermé le Prüfassistent (« Nach Ursache », « Nach Person », les causes) dans 24rem. Les deux restent comme avant.
import { it, expect } from "vitest";
import { infoUntenCss } from "../lib/infoUnten1223.jsx";
it("css:info_unten_1223 ne descend et n'enferme plus rien dans le Lohn", () => {
  const css = infoUntenCss();
  expect(css).not.toMatch(/lohnkosten-ablage|data-anker="lohnmonat"/);
  expect(css).not.toMatch(/lohn-pruef>\.sec-b/);
  expect(css, "les autres écrans gardent leur ordre").toMatch(/stamm-schirm/);
});
