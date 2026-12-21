// ============================================================
//  AUD-D07-G2-003 (04.11.2026) — LE SAKRA QUI REFUSE SA SCHICHT.
//  Constat (g2) : après le refus du Sakra (conf2 « abgelehnt »), le plan ne le
//  disait nulle part et le Planungsassistent affichait « ⭐ Sakra ok ».
//  La carte du MA cachait déjà présence et « Team melden » sur un refus
//  (vérifié ici, pour ne pas régresser).
//   ① le Wochenplan marque la ligne : « ⚠ Sakra hat abgesagt » ;
//   ② « Sakra ok » ne compte plus un Sakra qui a refusé ;
//   ③ la carte MA garde présence et Sakra masqués sur un refus.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { quelle } from "./_quelle.js"; import { mitN148Delta } from "./_n148-quelle-delta.js";   // T36 MaPlan (train 36) : App.jsx + écrans sortis (src/__tests__/_quelle.js)

const APP = mitN148Delta(quelle());   // alignement n°148 (M3 q9r8) : delta NOMMÉ, strict (src/__tests__/_n148-quelle-delta.js)

describe("AUD-D07-G2-003 — Sakra hat abgesagt", () => {
  it("① la ligne refusée d'un Sakra porte l'alerte au plan", () => {
    expect(APP).toContain('const sakraAbgesagtZeile=(bi,pi,d)=>{const pd=week&&week.blocks[bi]&&week.blocks[bi].pers[pi]&&week.blocks[bi].pers[pi].perDay[d];return !!(pd&&isSakraFn(pd.funktion)&&effektiveZelle(pd).name&&(best.statusVon({id:`${week.tag}_${bi}_${d}_${pi}`})||{}).st==="abgelehnt");};');
    expect(APP).toMatch(/\{sakraAbgesagtZeile\(bi,pi,d\)&&<span className="wchip red" data-anker="kasten\.sakra-abgesagt"[^>]*>⚠ \{tt\("Sakra hat abgesagt"\)\}<\/span>\}/);
  });
  it("② « Sakra ok » ne compte pas un Sakra qui a refusé", () => {
    expect(APP).toContain("const hatSakra=teamHatSakra(team.filter(p=>!sakraAbgesagtZeile(bi,b.pers.indexOf(p),d)),d,{abs,datum:dd});");
  });
  it("③ la carte MA : présence et Team melden masqués sur un refus", () => {
    expect(APP).toContain('{isToday&&!abwT&&bst.st!=="abgelehnt"&&(()=>{const a=anwesen[e.id];');
    expect(APP).toContain('{isToday&&sak&&gleicherName(sak.name,name)&&!abwT&&bst.st!=="abgelehnt"&&(()=>{');
  });
});
