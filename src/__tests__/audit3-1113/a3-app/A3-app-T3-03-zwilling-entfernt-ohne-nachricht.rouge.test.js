// A3-app-T3-03 (audit métier, 13.11) — PENDANT LE ZWILLING D'UN KASTEN, UN MA CONFIRMÉ RETIRÉ
// N'EST JAMAIS PRÉVENU.
// Wochenplan › ligne › « ⟳ Zwilling » › on retire une personne qui avait confirmé › « ✓ Zwilling fertig ».
// setP → meldeEntfernt → melde : dans la bulle, `melde` retient TOUT avis de la case (le compte monte)
// et rend false — l'avis kritisch « Aus Schicht entfernt » compris. « Zwilling fertig » n'écrit qu'à
// ceux qui tiennent la case MAINTENANT (zwillingNeuBestaetigen : « der Entfernte nicht », « sein
// Rueckzug laeuft ueber meldeEntfernt »). Le retiré n'apprend rien ; sa cloche « bitte bestätigen »
// a été soldée (schichtGlockenErledigen) ; il se présente au chantier.
// Rouge sur ee18 ; vert quand l'avis de retrait passe la bulle, ou part à « Zwilling fertig ».
import { describe, it, expect } from "vitest";
import { quelle } from "../../_quelle.js";

function koerper(start, ende) {
  const src = quelle();
  const a = src.indexOf(start);
  expect(a, start).toBeGreaterThan(0);
  const b = src.indexOf(ende, a);
  expect(b, ende).toBeGreaterThan(a);
  return src.slice(a, b);
}

describe("A3-app-T3-03 · le retrait pendant le Zwilling atteint la personne", () => {
  it("melde laisse passer « schicht_entfernt », ou « Zwilling fertig » prévient les retirés", () => {
    const melde = koerper("const melde=(n)=>{", "const zwillingFoto=");
    expect(melde).toContain("bl.kaesten.includes(z.block)");
    const fertig = koerper("const zwillingFertig=()=>{", "const zwillingAuftrag=");
    const durchgelassen = /schicht_entfernt/.test(melde);
    const nachgeholt = /schicht_entfernt|Aus Schicht entfernt|meldeEntfernt\(/.test(fertig);
    expect(durchgelassen || nachgeholt,
      "un MA confirmé retiré dans la bulle doit recevoir « Aus Schicht entfernt »").toBe(true);
  });
});
