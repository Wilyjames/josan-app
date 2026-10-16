// ============================================================
//  BUGS-947 · L01 · S030-3 — la Bilanz rendait la section carburant sans les Fahrtanfragen
//
//  `<FuelSec week={week} sd={sd}/>` : ni `anfragen`, ni rien. Or FuelSec le
//  lit pour `wocheDynamisch({autos,anfragen,weekTag})` et pour
//  `besondereFahrten(anfragen,week.monday)`. Les deux recevaient `undefined`,
//  donc les Fahrtanfragen approuvees et les Besondere Fahrten manquaient a la
//  section et a son total — alors que l'ecran Kraftstoff, lui, les passe
//  correctement.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S030-3 · la Bilanz rendait la section carburant sans les Fahrtanfragen", () => {
  it("la Bilanz recoit les Fahrtanfragen", () => {
    expect(APP).not.toContain("    {showSec(\"04\")&&<FuelSec week={week} sd={sd}/>}");
    expect(APP).toContain("    {showSec(\"04\")&&<FuelSec week={week} sd={sd} anfragen={anfragen}/>}");
    expect(APP).toContain("function Bilanz({week,sd,drole,anfragen}){");
  });

  it("elles arrivent par la MEME clef de requete que l ecran Kraftstoff", () => {
    expect(APP).toContain("const bilanzLt=useLeitstand({enabled:[\"master\",\"chefin\",\"kraftstoff\"].includes(drole||\"\")});");
    expect(APP).toContain("anfragen={bilanzLt.anfragen}");
    // la clef est unique, donc React Query ne refait aucune requete
    const H=readFileSync(new URL("../../../modules/kraftstoff/hooks.js",import.meta.url),"utf8");
    expect(H).toContain('queryKey: ["kraftstoff", "leitstand"]');
  });

  it("et sous la MEME garde de role", () => {
    const i=APP.indexOf("const bilanzLt=useLeitstand(");
    const l=APP.slice(i,APP.indexOf("\n",i));
    expect(l).toContain('["master","chefin","kraftstoff"].includes(drole||"")');
    // exactement la garde de KraftstoffFuelView
    expect(APP).toContain('const kann=["master","chefin","kraftstoff"].includes(drole||"");');
  });

  it("FuelSec lit bien anfragen pour ses deux calculs", () => {
    expect(APP).toContain("const zeilen=useMemo(()=>wocheDynamisch({autos,anfragen,weekTag:week.tag}),[autos,anfragen,week.tag]);");
    expect(APP).toContain("const besondere=useMemo(()=>besondereFahrten(anfragen,week.monday),[anfragen,week.monday]);");
  });
});
