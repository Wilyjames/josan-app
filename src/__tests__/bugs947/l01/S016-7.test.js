// ============================================================
//  BUGS-947 · L01 · S016-7 — UNE PANNE AU DEMARRAGE ET L'ECRAN DE
//  CHARGEMENT NE FINISSAIT JAMAIS.
//
//  `let idx=await planungRepository.listWeeks();` était attendu HORS de
//  tout try, dans l'IIFE asynchrone du boot. `setLoaded(true)` n'arrive
//  que 130 lignes plus bas. Une lecture refusée (réseau coupé, droit
//  retiré, dépôt indisponible) rejetait donc l'IIFE : la promesse partait
//  en rejet non traité, personne ne le disait, et l'écran restait sur le
//  chargement pour toujours. Il n'y avait même pas de message à lire.
//
//  La lecture est gardée, le défaut se DIT, et le boot continue avec un
//  index vide — un écran vide qu'on peut recharger vaut mieux qu'un écran
//  de chargement éternel.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S016-7 · le boot survit a une lecture refusee", () => {
  it("listWeeks n'est plus attendu a nu", () => {
    expect(APP).not.toContain("    let idx=await planungRepository.listWeeks();");
  });

  // 28.10.2026 · R3.5.5 EXT-27 H3 — Anker angepasst : der Index kommt aus `flaggeUndIndex`
  // (gleiche Lesung, mit der Flagge in einer Welle) ; der Schutz und die Meldung bleiben wortgleich.
  it("la lecture est gardee, et le defaut se DIT", () => {
    expect(APP).toContain("const idxVorab=flaggeUndIndex({flagge:globalDemoStatus,setzen:(an)=>{setGlobalDemo(an);setDemoGlobalS(an);},index:()=>planungRepository.listWeeks(),");
    expect(APP).toContain('let idx=[];try{idx=await idxVorab;}catch(e){console.error("[boot] listWeeks",e);toast(tt("Keine Verbindung zum Server"),"err");}');
  });

  it("le boot continue : setLoaded(true) reste atteignable", () => {
    const i = APP.indexOf("let idx=[];try{idx=await idxVorab;}");   // 28.10.2026 R3.5.5 H3 : Anker wie oben
    expect(i).toBeGreaterThan(-1);
    // Le meme IIFE de boot pose encore le drapeau de fin, apres ce point.
    expect(APP.indexOf("setLoaded(true)", i)).toBeGreaterThan(i);
  });

  });
