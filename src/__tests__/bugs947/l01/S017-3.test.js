// ============================================================
//  BUGS-947 · L01 · S017-3 et S017-4 — LE RADAR DU MATERIEL LISAIT UNE
//  HEURE MORTE.
//
//  `heute=useMemo(()=>new Date(),[mat.inventar,mat.bewegungen,data.weeks])`
//  ne se recalculait que si l'une de ces trois sources CHANGEAIT. Tant
//  que rien ne bougeait — c'est-a-dire le cas normal d'un ecran laisse
//  ouvert — `heute` gardait l'instant du premier rendu. Les retards
//  (`offeneRueckgaben(...).filter(r=>r.ueberfaellig)`) et les goulots
//  etaient donc juges sur une heure morte : une restitution qui devenait
//  en retard pendant que l'ecran etait ouvert ne s'allumait jamais.
//
//  S017-4 est le meme defaut sur la meme ligne, vu depuis le radar.
//
//  Le `new Date()` par rendu etait exclu a dessein (le commentaire
//  d'origine le dit : il casserait le cache des memos). L'horloge BAT
//  donc : un etat qui avance d'un cran par minute entre dans les
//  dependances. Une echeance a la journee n'a pas besoin de plus fin, et
//  le cache des memos survit entre deux battements.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S017-3 / S017-4 · l'horloge du radar bat", () => {
  it("l'ancienne ligne, sans horloge, a disparu", () => {
    expect(APP).not.toContain("  const heute=useMemo(()=>new Date(),[mat.inventar,mat.bewegungen,data.weeks]);");
  });

  it("un battement d'une minute entre dans les dependances", () => {
    expect(APP).toContain("const[uhrTick,setUhrTick]=useState(0);useEffect(()=>{const t=setInterval(()=>setUhrTick(x=>x+1),60000);return()=>clearInterval(t);},[]);const heute=useMemo(()=>new Date(),[mat.inventar,mat.bewegungen,data.weeks,uhrTick]);");
  });

  it("le minuteur est RELACHE au demontage : pas de fuite", () => {
    const i = APP.indexOf("const[uhrTick,setUhrTick]=useState(0);");
    const bout = APP.slice(i, APP.indexOf("},[]);", i) + 6);
    expect(bout).toContain("return()=>clearInterval(t);");
  });

  it("le radar et les goulots lisent bien ce `heute`", () => {
    const i = APP.indexOf("const[uhrTick,setUhrTick]=useState(0);");
    const apres = APP.slice(i, APP.indexOf("\n  //", i));
    expect(apres).toContain("offeneRueckgaben(mat.inventar,mat.bewegungen,data.weeks,heute,mat.rueckgaben).filter(r=>r.ueberfaellig)");
    // et `heute` est dans LEURS dependances, donc ils se rejouent au battement
    expect(apres).toContain("[mat.inventar,mat.bewegungen,data.weeks,heute,mat.rueckgaben]");
  });

  it("le `new Date()` par rendu reste exclu — le cache des memos survit", () => {
    const i = APP.indexOf("const[uhrTick,setUhrTick]=useState(0);");
    const bout = APP.slice(i, APP.indexOf("uhrTick]);", i) + 10);
    // `heute` reste un useMemo : il ne change qu'au battement, pas a chaque rendu.
    expect(bout).toContain("const heute=useMemo(()=>new Date(),[");
  });
});
