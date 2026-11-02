// ============================================================
//  BUGS-947 · L01 · S027-3 — une ecriture refusee laissait les autres semaines videes en silence
//
//  Les `writeWeek` partaient en `Promise.all`, qui REJETTE au premier echec.
//  Les semaines deja ecrites restaient donc vidies cote serveur pendant que
//  l'etat et l'index continuaient a les montrer pleines, et le rejet ne
//  disait rien a personne.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S027-3 · une ecriture refusee laissait les autres semaines videes en silence", () => {
  it("allSettled : un refus n abandonne plus les autres", () => {
    expect(APP).not.toContain("      await Promise.all((data.weeks||[]).map(w=>planungRepository.writeWeek(w.tag,{...w,blocks:[]})));");
    expect(APP).toContain("      const erg=await Promise.allSettled((data.weeks||[]).map(w=>planungRepository.writeWeek(w.tag,{...w,blocks:[]})));const kaputt=erg.filter(r=>r.status===\"rejected\").length;if(kaputt)toast(tt(\"Nicht gespeichert\")+\" — \"+kaputt+\"/\"+erg.length,\"err\");");
  });

  it("le nombre de refus se DIT, avec le total", () => {
    const i=APP.indexOf("const erg=await Promise.allSettled(");
    const l=APP.slice(i,APP.indexOf("\n",i));
    expect(l).toContain('r.status==="rejected"');
    expect(l).toContain("kaputt+\"/\"+erg.length");
  });
});
