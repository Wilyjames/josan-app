// ============================================================
//  BUGS-947 · L01 · S028-5 — le plan changeait de main avant que la confirmation soit ecrite
//
//  `props.updateWeek(i,…)` ecrivait le plan — et declenchait la sauvegarde
//  differee — AVANT le `await bestaetigungRepository.antwort(...)`. Si cette
//  ecriture jetait (reseau coupe, conflit de version), le plan montrait deja
//  la personne echangee alors qu'aucune confirmation n'existait et que la
//  demande restait `genehmigt`. L'echange avait l'air fait et ne l'etait pas.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

// SIM5 T4 : depuis O1 0c3febb74 le plan s'ecrit par le TAG de la semaine (`updateWeek(r.weekTag,…)`) et non plus par sa place `i` ; meme ecriture, meme ordre. Les reperes suivent la source, sans s'elargir.
describe("S028-5 · le plan changeait de main avant que la confirmation soit ecrite", () => {
  it("le plan ne change plus avant la porte", () => {
    expect(APP).not.toContain("    props.updateWeek(r.weekTag,w=>{tauschImPlan(w,r,ma.name);});\n    // ---");
  });

  it("il change APRES l ecriture, sur la meme instruction qui l attend", () => {
    expect(APP).toContain("    });props.updateWeek(r.weekTag,w=>{tauschImPlan(w,r,ma.name);});};");
  });

  it("l ordre reel dans le texte : antwort d abord, updateWeek ensuite", () => {
    const i=APP.indexOf("const tauschErfasstVon=akteurPerson(verlaufAkteur())");
    expect(i).toBeGreaterThan(-1);
    const corps=APP.slice(i,APP.indexOf("tauschImPlan(w,r,ma.name);})",i)+28);
    const ecrit=corps.indexOf("await bestaetigungRepository.antwort({");
    const plan=corps.indexOf("props.updateWeek(r.weekTag,w=>{tauschImPlan(w,r,ma.name);})");
    expect(ecrit).toBeGreaterThan(-1);
    expect(plan).toBeGreaterThan(ecrit);
  });

  it("un rejet de l ecriture empeche donc le plan de bouger", () => {
    // `await` sur une promesse rejetee jette : la suite ne court pas.
    const i=APP.indexOf("await bestaetigungRepository.antwort({");
    expect(APP.slice(i-40,i)).not.toContain("catch");
  });
});
