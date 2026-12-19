// ============================================================
//  VITESSE 4 · 19.12.2026 — perf:planspiel_vorladen_1219 : le code de la ville chargé après la vague, pour un profil
//  du bureau, une fois par page. AUS : rien (aucun minuteur, aucun import).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import { codeVorladenPlanen, _codeVorladenVergessen, PLANSPIEL_VORLADEN_SCHALTER, WARTE_MS } from "../../modules/planspiel1215/host/codeVorladen1219.js";
import { BUERO_PROFILE } from "../../modules/zwillingRegler/stand.js";

const AN = () => true; const AUS = () => false;
function welt({ bereit = "complete" } = {}) {
  const uhren = []; const ruhe = []; const lauscher = [];
  const fenster = { requestIdleCallback: (f) => ruhe.push(f), addEventListener: (e, f) => lauscher.push([e, f]) };
  return { uhren, ruhe, lauscher, fenster, dok: { readyState: bereit }, uhr: (f, ms) => uhren.push([f, ms]) };
}
beforeEach(() => _codeVorladenVergessen());

describe("perf:planspiel_vorladen_1219", () => {
  it("la clé", () => {
    expect(PLANSPIEL_VORLADEN_SCHALTER).toBe("perf:planspiel_vorladen_1219");
    expect(WARTE_MS).toBe(1000);
  });

  it("AUS : rien de planifié, aucun minuteur, aucun import", () => {
    const w = welt(); const laden = vi.fn();
    expect(codeVorladenPlanen({ an: AUS, spiel: AN, profil: () => "chefin", laden, fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(false);
    expect(w.uhren).toHaveLength(0); expect(w.lauscher).toHaveLength(0); expect(laden).not.toHaveBeenCalled();
  });

  it("Planspiel AUS, ou profil hors du bureau (MA, sans compte) : rien", () => {
    for (const [spiel, profil] of [[AUS, "chefin"], [AN, "mitarbeiter"], [AN, null], [AN, "sakra"]]) {
      _codeVorladenVergessen(); const w = welt(); const laden = vi.fn();
      expect(codeVorladenPlanen({ an: AN, spiel, profil: () => profil, laden, fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(false);
      expect(w.uhren).toHaveLength(0); expect(laden).not.toHaveBeenCalled();
    }
  });

  it("AN, profil du bureau (droit = BUERO_PROFILE, miroir de zwilling_buero_profile) : WARTE_MS, puis repos, puis le code", async () => {
    for (const profil of BUERO_PROFILE) {
      _codeVorladenVergessen(); const w = welt(); const laden = vi.fn(() => Promise.resolve());
      expect(codeVorladenPlanen({ an: AN, spiel: AN, profil: () => profil, laden, fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(true);
      expect(w.uhren).toHaveLength(1); expect(w.uhren[0][1]).toBe(WARTE_MS); expect(laden).not.toHaveBeenCalled();
      w.uhren[0][0](); expect(w.ruhe).toHaveLength(1); expect(laden).not.toHaveBeenCalled();
      w.ruhe[0](); await Promise.resolve(); await Promise.resolve();
      expect(laden).toHaveBeenCalledTimes(1);
    }
  });

  it("document pas encore chargé : on attend « load »", () => {
    const w = welt({ bereit: "loading" });
    codeVorladenPlanen({ an: AN, spiel: AN, profil: () => "chefin", laden: () => Promise.resolve(), fenster: w.fenster, dok: w.dok, uhr: w.uhr });
    expect(w.uhren).toHaveLength(0); expect(w.lauscher.map((x) => x[0])).toEqual(["load"]);
    w.lauscher[0][1](); expect(w.uhren).toHaveLength(1);
  });

  it("une fois par page ; un échec est avalé", async () => {
    const w = welt(); const laden = vi.fn(() => Promise.reject(new Error("netz")));
    expect(codeVorladenPlanen({ an: AN, spiel: AN, profil: () => "chefin", laden, fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(true);
    expect(codeVorladenPlanen({ an: AN, spiel: AN, profil: () => "chefin", laden, fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(false);
    w.uhren[0][0](); w.ruhe[0](); await new Promise((r) => setTimeout(r, 0));
    expect(laden).toHaveBeenCalledTimes(1);
  });

  it("la clé qui lève une erreur : rien", () => {
    const w = welt();
    expect(codeVorladenPlanen({ an: () => { throw new Error("x"); }, spiel: AN, profil: () => "chefin", fenster: w.fenster, dok: w.dok, uhr: w.uhr })).toBe(false);
  });

  it("hôte : tagesbericht/index.js complète une ligne existante (21 lignes), PlanspielTor.jsx intouché ; mêmes modules que l'onglet", () => {
    const idx = fs.readFileSync("src/modules/tagesbericht/index.js", "utf8");
    expect(idx.split("\n")).toHaveLength(22);   // 21 lignes + fin de fichier
    expect(idx).toContain('import { codeVorladenPlanen } from "../planspiel1215/host/codeVorladen1219.js"; codeVorladenPlanen();');
    expect(fs.readFileSync("src/modules/planspiel1215/host/PlanspielTor.jsx", "utf8")).not.toContain("codeVorladen");
    const tor = fs.readFileSync("src/modules/planspiel1215/host/PlanspielTor.jsx", "utf8");
    const mod = fs.readFileSync("src/modules/planspiel1215/host/codeVorladen1219.js", "utf8");
    for (const s of ['import("./planspiel.gen.js")', 'import("./spaet.js")']) { expect(tor).toContain(s); expect(mod).toContain(s); }
  });
});
