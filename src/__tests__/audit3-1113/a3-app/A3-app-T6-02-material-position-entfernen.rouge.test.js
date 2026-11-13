// A3-app-T6-02 (audit métier, 13.11) — « Position entfernen » SANS DROIT MATERIAL.
// Material › Bestand & Radar › bloc « MATERIAL-AUSGANG ANNULLIERT » : le bouton
// « Position entfernen » appelle updateWeek(...splice) sans lire `kannMaterial`.
// Le Teamleiter (vue material, PAS dans MATERIAL_SCHREIBT — ordre du 24.10 « lecture
// uniquement ») le voit et retire une ligne du plan ; plan:week:* accepte son écriture
// (schreiben.durchfuehrung, s1 20261103180000 l.146). Toutes les autres portes de cette
// vue (×, + Material, übernehmen, Artikel) sont gardées par kannMaterial.
import { describe, it, expect } from "vitest";
import { appAllein } from "../../_quelle.js";

describe("A3-app-T6-02 · Position entfernen gardé par le droit material", () => {
  it("le bouton de la cascade Storno lit kannMaterial", () => {
    const src = appAllein();
    const a = src.indexOf('{v.neueLage==="verfuegbar"');
    expect(a).toBeGreaterThan(0);
    const b = src.indexOf('{tt("Position entfernen")}</button>', a);
    expect(b).toBeGreaterThan(a);
    const stueck = src.slice(a - 200, b);
    expect(/kannMaterial|darfSchreiben\("material"/.test(stueck), "le geste qui retire une position du plan doit exiger le droit material").toBe(true);
  });
});
