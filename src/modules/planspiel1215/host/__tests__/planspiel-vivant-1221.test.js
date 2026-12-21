// ============================================================
//  PLANSPIEL VIVANT 21.12 (Chef : « pourquoi la ville est-elle morte ? ») :
//   ① dans l'app, le décor tourne tant que la ville est à l'écran (stillNach = Infinity dès que l'hôte est là), les dossiers
//      lus roulent (lebenTakt dans l'horloge), la lumière du Kreislauf n'est plus cachée ; hors app : 12 s, comme avant ;
//   ② le Steuerpult fait relire la VILLE après un réglage (PL_APP.pulsRelesen, sonnette « zwilling ») et la main dorée agit ; sans ville : rien, sans erreur.
//  La preuve dans Chromium (images, images/s) : scripts/planspiel-vivant-1221/captures.mjs → docs/captures/planspiel-vivant-1221.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { stadtNachRegeln } from "../pupitre/Pupitre.jsx";

const GEN = fs.readFileSync(path.resolve(__dirname, "../planspiel.gen.js"), "utf8");
const QUELLE = fs.readFileSync(path.resolve(__dirname, "../../../../../docs/planspiel-1215/plan/p3-karte.js"), "utf8");

describe("PLANSPIEL VIVANT 21.12", () => {
  it("① la ville vit dans l'app (source et généré)", () => {
    for (const t of [QUELLE, GEN]) {
      expect(t).toContain("const stillNach = () => ((PL.app && PL.app.an && PL.app.an()) || (PL.appLeben && PL.appLeben()) ? Infinity : STILL_NACH);");
      expect(t).not.toMatch(/appLeben\(\) \? 0 : STILL_NACH/);
      expect(t).toContain("if (dekor) { wach += dt; zeit += dt; dekorDt += dt; lebenTakt(dt); }");
      expect(t).not.toContain('if (appK()) kreisG.style.display = "none"');
    }
  });
  it("② le Steuerpult relit la ville et la main agit", async () => {
    const pulsRelesen = vi.fn(async () => true), fxHand = vi.fn();
    stadtNachRegeln({ PL_APP: { pulsRelesen }, PL: { karte: { fxHand } } });
    expect(pulsRelesen).toHaveBeenCalledWith([{ quelle: "zwilling" }]);
    expect(fxHand).toHaveBeenCalledWith("org.haende");
    expect(() => stadtNachRegeln({})).not.toThrow();
    expect(() => stadtNachRegeln(null)).not.toThrow();
    expect(() => stadtNachRegeln({ PL_APP: { pulsRelesen: () => Promise.reject(new Error("tombée")) } })).not.toThrow();
  });
});
