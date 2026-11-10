// Audit métier 10.11.2026 · baustelle-ln m4 — Bestätigungen se contredisait : « 8/9 · 8 bestätigt » à côté de
// « 📤 Plan noch nicht gesendet — vorher kann er nicht bestätigen ». Cas réel : des confirmations saisies au bureau ou
// par WhatsApp, sans envoi du plan dans l'app. Désormais, qui a déjà confirmé lit « Plan nicht über die App gesendet —
// Bestätigungen kamen auf anderem Weg », et le « Erst den Plan senden » ne s'affiche plus pour lui (le lien WhatsApp
// reste). ROUGE sur b3166c1009, VERT après. Rien ne se décale.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const src = readFileSync(new URL("../components/UnbestaetigtBoard.jsx", import.meta.url), "utf8");
describe("audit 10.11 ln m4 — pas de contradiction", () => {
  it("le juge : au moins une Schicht confirmée", () => {
    expect(src).toMatch(/const hatGeantwortet = \(z\) => \{ const p = zaehlungPro\.get\(namensSchluessel\(z\.name\)\); return !!\(p && p\.n > 0\)/);   // train 25 : la garde de ln m4 et celle de Urlaub m5 sont une seule (hatGeantwortet), aussi stricte
  });
  it("la ligne méta et le geste suivent ce juge", () => {
    expect(src).toMatch(/tt\(hatGeantwortet\(z\) \? "Plan-Versand nicht vermerkt — Antworten liegen schon vor" : "Plan noch nicht gesendet"\)/);
    expect(src).toMatch(/!frei\(z\.name\) \? <span className="fns" data-testid="ub-erst-senden">📤 \{tt\(hatGeantwortet\(z\) \? "Erst den Plan senden — die übrigen Schichten bestätigt er danach in der App"/);
  });
});
