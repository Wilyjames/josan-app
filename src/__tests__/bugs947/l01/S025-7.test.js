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
    // 27.10.2026 (Inhaber, Stundenkonto nach Vertrag) : le Soll passe par
    // `stundenkontoSoll`, qui garde LA MÊME règle — une fois par semaine
    // SERVIE (rejouée ci-dessous et dans vertragsWochen.test.js).
    // W1-i (03-H1/03-M4) : Soll und Ist lesen dieselbe Liste — die abgeschlossenen Wochen des Zeitraums.
    expect(APP).toContain("const sk=stundenkontoSoll(sd,ma,teil.konto,ziel);");
    expect(APP).toContain("        const soll=sk.sollMin;const saldo=kontoNet+gs.minuten-soll;");
  });

  it("il compte la MEME source que qNet", () => {
    // 22.10.2026 (Istzeiten, ordre de Proprietaire 15 h 05) : qNet compte les
    // minutes CONSTATEES (`e.sp.echt`, la carte des Zeitbefunde — n°275),
    // plus le plan nu (`e.net`). Le FAIT mesure ici reste le meme : le
    // compteur du Soll lit la MEME source que qNet.
    expect(APP).toContain("const kontoNet=teil.konto.reduce((s,e)=>s+e.sp.echt,0);");
    const i=APP.indexOf("const all=useMemo(()=>allEinsaetze(data).filter(e=>gleicherName(e.name,name))");
    expect(i).toBeGreaterThan(-1);
  });

  it("weekTag existe bien sur chaque Einsatz", () => {
    // 21.12.2026 (C2-ROUGES-SUITE) : weekEinsaetze vit dans lib/schichtKern.js depuis 7c42b5186aa (L9, woche.js le réexporte).
    const W=readFileSync(new URL("../../../lib/woche.js",import.meta.url),"utf8")+readFileSync(new URL("../../../lib/schichtKern.js",import.meta.url),"utf8");
    expect(W).toContain("weekTag:week.tag");
  });

  it("LA REGLE, rejouee : deux semaines travaillees sur cinq chargees", () => {
    const all=[{weekTag:"A",net:2400},{weekTag:"A",net:2400},{weekTag:"B",net:2400}];
    const ziel=40;
    expect(5*ziel*60).toBe(12000);
    expect(new Set(all.map(e=>e.weekTag)).size*ziel*60).toBe(4800);
  });

  it("LA REGLE, rejouee sur stundenkontoSoll : deux semaines servies, pas trois Einsätze", async () => {
    const { stundenkontoSoll } = await import("../../../modules/lohn/vertragsWochen.js");
    const all=[{weekTag:"17.08-23.08.26"},{weekTag:"17.08-23.08.26"},{weekTag:"24.08-30.08.26"}];
    expect(stundenkontoSoll({},{id:"x"},all,40).sollMin).toBe(4800);
  });
});
