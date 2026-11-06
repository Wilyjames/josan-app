// ============================================================
//  H2-ter · §13.8 point 8 (mineur déclaré) — « Prüfen & senden » n'est
//  atteignable que HORS LIGNE : OfflineLeiste (`if (online) return null`) le
//  porte, le tiroir du bureau (App.jsx, WarteschlangeFuss, ligne `fuss-halt`)
//  n'offre que « Verwerfen ». En ligne, une entrée retenue (kollision,
//  verweigert, et demain les retenues des points 1-4) n'a donc qu'une sortie :
//  la jeter. BANC ROUGE du plan : épingle de source, le geste doit exister
//  dans la ligne `fuss-halt` du tiroir, hors des entrées `spur_zu_gross`
//  (tour 5 : jamais d'envoi pour elles).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const app = readFileSync(fileURLToPath(new URL("../../legacy/App.jsx", import.meta.url)), "utf8");

describe("H2-ter · 8 — le tiroir du bureau offre « Prüfen & senden » en ligne", () => {
  const start = app.indexOf("{halt.map(x=>{const z=haltZeile(x);");
  const zeile = start < 0 ? "" : app.slice(start, app.indexOf("{korb.length>0&&", start));

  it("la ligne fuss-halt existe (repère)", () => {
    expect(start, "repère du tiroir").toBeGreaterThan(0);
    expect(zeile).toContain("fuss-verwerfen");
  });

  it("la ligne fuss-halt porte le geste « Prüfen & senden » (ausstandBestaetigen)", () => {
    expect(zeile).toContain('tt("Prüfen & senden")');
    expect(zeile).toMatch(/ausstandBestaetigen\(/);
  });

  it("le geste n'est pas offert à une entrée spur_zu_gross", () => {
    // le bouton vit dans la branche « autres motifs » de l'alternative z.zuGross
    const i = zeile.indexOf('tt("Prüfen & senden")');
    const sonst = zeile.indexOf(":(", zeile.indexOf("z.zuGross?"));
    expect(i).toBeGreaterThan(sonst);
  });
});
