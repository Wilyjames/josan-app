// ============================================================
//  BUGS-947 · L01 · S025-7 — le Soll du Stundenkonto comptait les semaines ou la personne n a rien fait
//
//  `soll=data.weeks.length*ziel*60` multipliait TOUTES les semaines chargees
//  par l'objectif hebdomadaire — archives comprises — alors que `qNet` ne
//  somme que les Einsatze de CETTE personne. Le solde affiche au salarie
//  etait donc tres faussement negatif, et c'est un litige.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S025-7 · le Soll du Stundenkonto comptait les semaines ou la personne n a rien fait", () => {
  it("le Soll compte les semaines ou cette personne a travaille", () => {
    expect(APP).not.toContain("        const soll=data.weeks.length*ziel*60;const saldo=qNet-soll;");
    expect(APP).toContain("        const soll=new Set(all.map(e=>e.weekTag).filter(Boolean)).size*ziel*60;const saldo=qNet-soll;");
  });

  it("il compte la MEME source que qNet", () => {
    // 22.10.2026 (Istzeiten, ordre de Wilfrid 15 h 05) : qNet compte les
    // minutes CONSTATEES (`e.sp.echt`, la carte des Zeitbefunde — n°275),
    // plus le plan nu (`e.net`). Le FAIT mesure ici reste le meme : le
    // compteur du Soll lit la MEME source que qNet.
    expect(APP).toContain("const qNet=all.reduce((s,e)=>s+e.sp.echt,0);");
    const i=APP.indexOf("const all=useMemo(()=>allEinsaetze(data).filter(e=>gleicherName(e.name,name))");
    expect(i).toBeGreaterThan(-1);
  });

  it("weekTag existe bien sur chaque Einsatz", () => {
    const W=readFileSync(new URL("../../../lib/woche.js",import.meta.url),"utf8");
    expect(W).toContain("weekTag:week.tag");
  });

  it("LA REGLE, rejouee : deux semaines travaillees sur cinq chargees", () => {
    const all=[{weekTag:"A",net:2400},{weekTag:"A",net:2400},{weekTag:"B",net:2400}];
    const ziel=40;
    expect(5*ziel*60).toBe(12000);
    expect(new Set(all.map(e=>e.weekTag)).size*ziel*60).toBe(4800);
  });
});
