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
    expect(src).toMatch(/const schonBestaetigt = \(name\) => \{ const p = zaehlungPro\.get\(namensSchluessel\(name\)\); return !!\(p && p\.n > 0\); \};/);
  });
  it("la ligne méta et le geste suivent ce juge", () => {
    expect(src).toMatch(/tt\(schonBestaetigt\(z\.name\) \? "Plan nicht über die App gesendet — Bestätigungen kamen auf anderem Weg \(Büro \/ WhatsApp\)" : "Plan noch nicht gesendet"\)/);
    expect(src).toMatch(/!frei\(z\.name\) && !schonBestaetigt\(z\.name\) \? <span className="fns" data-testid="ub-erst-senden">/);
  });
});
