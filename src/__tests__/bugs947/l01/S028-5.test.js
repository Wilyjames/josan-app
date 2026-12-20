// ============================================================
//  BUGS-947 · L01 · S028-5 — le plan changeait de main avant que la confirmation soit ecrite
//
//  `props.updateWeek(i,…)` ecrivait le plan — et declenchait la sauvegarde
//  differee — AVANT le `await bestaetigungRepository.antwort(...)`. Si cette
//  ecriture jetait (reseau coupe, conflit de version), le plan montrait deja
//  la personne echangee alors qu'aucune confirmation n'existait et que la
//  demande restait `genehmigt`. L'echange avait l'air fait et ne l'etait pas.
//
//  M3 dispo-verw-fix-1208 (08.12.2026, constat 5, tranché par la coordination) : l'ORDRE s'inverse — le plan s'écrit
//  d'abord (avec le 4e argument), la file est attendue, un échec lève AVANT la confirmation. L'intention de S028-5 est
//  gardée autrement : si la confirmation est refusée, la case du plan reprend son état d'avant (`planZurueck`), et
//  l'exception remonte. Le banc mesure le nouveau sens, avec la même force.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const PLAN = "props.updateWeek(r.weekTag,w=>{const pz=";
const VERDIKT = "planEcht=tauschImPlan(w,r,ma.name,{maId:ma.id,vonName:a.name,vonMaId:a.mitarbeiterId});";

describe("S028-5 · jamais un échange montré sans sa confirmation", () => {
  it("l'ancienne écriture (plan attaché après le magasin) n'existe plus", () => {
    expect(APP).not.toContain("    });props.updateWeek(r.weekTag,w=>{tauschImPlan(w,r,ma.name);});};");
  });

  it("le plan s'écrit, la file est ATTENDUE, puis le magasin", () => {
    const i = APP.indexOf("const tauschErfasstVon=akteurPerson(verlaufAkteur())");
    expect(i).toBeGreaterThan(-1);
    const corps = APP.slice(i, APP.indexOf("const bandUnten=bandInDerReihe(", i));
    const plan = corps.indexOf(VERDIKT);
    const warten = corps.indexOf("await planTuer.warten(r.weekTag,planSeit)");
    const ecrit = corps.indexOf("await bestaetigungRepository.antwort({");
    expect(corps.indexOf(PLAN)).toBeGreaterThan(-1);
    expect(plan).toBeGreaterThan(-1);
    expect(warten).toBeGreaterThan(plan);
    expect(ecrit).toBeGreaterThan(warten);
  });

  it("un rejet du magasin remet le plan, puis jette", () => {
    const i = APP.indexOf("await bestaetigungRepository.antwort({");
    expect(APP.slice(i - 40, i)).not.toContain("catch");
    expect(APP.slice(i, APP.indexOf("};", APP.indexOf("}).catch(", i)) + 2)).toContain("}).catch(e=>{planZurueck();throw e;});};");
  });

  it("la remise ne touche la case que si elle porte encore le repreneur", () => {
    const i = APP.indexOf("const planZurueck=()=>{");
    expect(i).toBeGreaterThan(-1);
    expect(APP.slice(i, APP.indexOf("};", i))).toContain("if(!pc||pc.gemeldet!==ma.name)return;");
  });
});
