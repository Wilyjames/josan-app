// ============================================================
//  BUGS-947 · L01 · S029-1 — le bouton confirmait un releve d heures qui n avait pas d heures
//
//  La liste ne filtre que sur `st==='offen'`. Le bouton de confirmation ne
//  regardait ni `r.von` ni `r.bis` : la boite s'ouvrait en annoncant
//  « undefined–undefined », et la ligne passait tout de meme a `st:'ok'` —
//  c'est-a-dire ENTRAIT DANS LE LOHN du mois.
//  S029-2, meme geste : l'ecriture repartait du `ist` du rendu, et aucune
//  serrure de mois clos ne la precedait.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S029-1 · le bouton confirmait un releve d heures qui n avait pas d heures", () => {
  it("le bouton est desarme quand il n y a pas d heures", () => {
    expect(APP).toContain("          <button className=\"linkbtn\" disabled={!(r.von&&r.bis)} onClick={async()=>{if(!(r.von&&r.bis))return;");
  });

  it("la garde est DOUBLE : desarmer un bouton n est pas une serrure", () => {
    const i=APP.indexOf('disabled={!(r.von&&r.bis)}');
    expect(i).toBeGreaterThan(-1);
    expect(APP.slice(i,i+200)).toContain("if(!(r.von&&r.bis))return;");
  });

  it("le mois clos est demande avant d ecrire dans le Lohn", () => {
    const i=APP.indexOf('disabled={!(r.von&&r.bis)}');
    const l=APP.slice(i,APP.indexOf("\n",i));
    expect(l).toContain("const mkB=e&&e.date?monthKey(e.date):null;");
    expect(l).toContain("if(mkB&&await abschlussRepository.istGeschlossen(mkB))return;");
  });

  it("les deux ecritures partent de la valeur FRAICHE (S029-2)", () => {
    expect(APP).not.toContain("            setIst({...ist,[id]:{...r,st:\"ok\"}});");
    expect(APP).toContain("            setIst(p=>({...(p||{}),[id]:{...r,st:\"ok\"}}));");
    expect(APP).not.toContain("            setIst({...ist,[id]:{...r,st:\"abgelehnt\",motiv:String(a.text||\"\")}});");
    expect(APP).toContain("            setIst(p=>({...(p||{}),[id]:{...r,st:\"abgelehnt\",motiv:String(a.text||\"\")}}));");
  });

  it("setIst sait resoudre une forme fonctionnelle (sinon le miroir l ecrirait)", () => {
    expect(APP).toContain('const setIst=(v,opt)=>{const alt=frisch.current.ist||ist;const n=frischerWert(frisch,"ist",v);');
    expect(APP).toContain('return spiegelSchreiben("state:ist",n);};');
  });
});
