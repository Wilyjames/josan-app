// ============================================================
//  AUDIT MÉTIER 12.11.2026 · FAUTE-lohn-04 (M1.ba-17) — BANC ROUGE, ne corrige rien.
//  QCM R1 (Inhaber 30.10.2026) : lire les taux = droit `lohn.saetze_lesen`, « donné à ceux qui l'ont
//  aujourd'hui SAUF QM (⚠ retrait) » → `darfLohnsaetze("qm") === false` (lohnsaetze.js:150-155).
//  Mais le menu par défaut de QM garde la vue « loehne » (roles.js, liste qm : "lohnauto","loehne"),
//  et Stammdaten ouvre <LohnSaetze> sur ce seul critère de menu (StammdatenSchirm.jsx:1280-1282) ;
//  <LohnSaetze> (App.jsx:13943) ne garde que l'ÉCRITURE (darfLohnsaetzePflegen), pas la lecture.
//  Les taux affichés viennent de data.stammdaten : vides si le bloc n'en porte plus, sinon lisibles.
//  Attendu : le menu et le droit disent la même chose — pas de vue « loehne » sans droit de lecture.
// ============================================================
import { describe, it, expect } from "vitest";
import { ansichtenVon } from "../../lib/roles.js";
import { darfLohnsaetze } from "../../lib/lohnsaetze.js";

describe("FAUTE-lohn-04 · QM : la vue des Stundensätze reste au menu alors que le droit de lecture lui est retiré", () => {
  it("témoins : Lohn a la vue ET le droit ; QM n'a pas le droit (QCM R1)", () => {
    expect(ansichtenVon("lohn")).toContain("loehne");
    expect(darfLohnsaetze("lohn")).toBe(true);
    expect(darfLohnsaetze("qm")).toBe(false);
  });
  it("QM : pas de vue « loehne » sans droit de lecture des taux", () => {
    expect(ansichtenVon("qm").includes("loehne") && !darfLohnsaetze("qm")).toBe(false);
  });
});
